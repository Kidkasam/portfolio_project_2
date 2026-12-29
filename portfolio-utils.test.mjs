import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    PROJECT_DATA,
    EXPERIENCE_DATA,
    BLENDER_WORKS,
    EMAIL_ADDRESS,
    classifyContactResponse,
    validateContactPayload
} from './portfolio-utils.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test('all projects have verified fields, existing WebP assets, and no bracket placeholders', () => {
    const entries = Object.entries(PROJECT_DATA);
    assert.equal(entries.length, 4);

    for (const [id, project] of entries) {
        assert.ok(project.index && project.title && project.category, `Missing core fields on ${id}`);
        assert.ok(project.image.endsWith('.webp'), `${id} should use optimized WebP image`);
        assert.ok(fs.existsSync(path.join(__dirname, project.image)), `Missing asset ${project.image}`);
        assert.ok(project.architectureFlow.length > 10, `${id} missing architectureFlow`);
        assert.ok(project.architectureNotes.length >= 2, `${id} missing architectureNotes`);
        assert.ok(project.ownershipItems.length >= 2, `${id} missing ownershipItems`);
        assert.ok(project.specs.length >= 3, `${id} missing specs`);
        assert.match(project.repo, /^https:\/\/github\.com\//, `${id} repo should be valid GitHub URL`);
        if (project.live) {
            assert.match(project.live, /^https:\/\//, `${id} live URL must use https`);
        }

        const serialized = JSON.stringify(project);
        assert.ok(!serialized.includes('[Role Title]'), `Placeholder leaked in ${id}`);
        assert.ok(!serialized.includes('[Live URL]'), `Placeholder leaked in ${id}`);
    }
});

test('experience contains realistic verified entries without placeholders', () => {
    assert.equal(EXPERIENCE_DATA.length, 2);
    const combined = JSON.stringify(EXPERIENCE_DATA);
    assert.ok(!combined.includes('[Company'));
    assert.ok(!combined.includes('[Start Date'));
    assert.ok(combined.includes('Adama Science and Technology University'));
});

test('classifyContactResponse distinguishes success, activation, and errors', () => {
    assert.deepEqual(
        classifyContactResponse(true, { success: 'true', message: 'Sent' }),
        { status: 'success', message: 'Sent' }
    );
    const activation = classifyContactResponse(true, {
        success: 'false',
        message: "This form needs Activation. We've sent you an email containing an 'Activate Form' link."
    });
    assert.equal(activation.status, 'activation');
    assert.ok(activation.message.includes(EMAIL_ADDRESS));

    const genericFail = classifyContactResponse(false, { success: 'false', message: 'Rate limited.' });
    assert.deepEqual(genericFail, { status: 'error', message: 'Rate limited.' });

    const emptyFail = classifyContactResponse(false, {});
    assert.equal(emptyFail.status, 'error');
    assert.ok(emptyFail.message.includes(EMAIL_ADDRESS));
});

test('blender works reference existing preview images and downloadable .blend files', () => {
    assert.equal(BLENDER_WORKS.length, 2);
    for (const work of BLENDER_WORKS) {
        assert.ok(work.blendFile.endsWith('.blend'), `${work.id} should provide a .blend download`);
        assert.ok(fs.existsSync(path.join(__dirname, work.blendFile)), `Missing ${work.blendFile}`);
        assert.ok(work.views.length >= 1, `${work.id} missing preview views`);
        for (const view of work.views) {
            assert.ok(/\.(webp|gif)$/.test(view.src), `${work.id} preview should be WebP or GIF`);
            assert.ok(fs.existsSync(path.join(__dirname, view.src)), `Missing ${view.src}`);
        }
    }
});

test('validateContactPayload validates fields and catches honeypot spam', () => {
    const bot = validateContactPayload({ name: 'Bot', email: 'bot@test.com', message: 'spam message', honey: 'filled' });
    assert.equal(bot.valid, false);
    assert.equal(bot.isBot, true);

    const invalid = validateContactPayload({ name: 'A', email: 'bad', message: 'hi' });
    assert.equal(invalid.valid, false);
    assert.ok(invalid.fieldErrors.name);
    assert.ok(invalid.fieldErrors.email);
    assert.ok(invalid.fieldErrors.message);

    const ok = validateContactPayload({
        name: 'Dawit Bekele',
        email: 'dawit@example.com',
        message: 'Interested in collaborating on a Django and React API.'
    });
    assert.equal(ok.valid, true);
    assert.deepEqual(ok.fieldErrors, {});
});
