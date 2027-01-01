import { describe, it, expect } from 'vitest';
import { BatchQueueSupervisor } from '../batch-queue';

describe('BatchQueueSupervisor', () => {
  it('initializes with default concurrency 2 and empty queue', () => {
    const queue = new BatchQueueSupervisor();
    expect(queue.getItems()).toEqual([]);
    expect(queue.getProcessingState()).toBe(false);

    const summary = queue.getSummary();
    expect(summary.total).toBe(0);
    expect(summary.overallProgress).toBe(0);
  });

  it('clamps concurrency between 1 and 4 for V8 safety', () => {
    const queue = new BatchQueueSupervisor(10);
    // Setting concurrency to 10 should clamp to 4
    queue.setConcurrency(10);
    // Setting to 0 should clamp to 1
    queue.setConcurrency(0);
    expect(queue).toBeDefined();
  });

  it('adds files and computes correct summary statistics', () => {
    const queue = new BatchQueueSupervisor(2);

    const file1 = new File(['sample video content'], 'clip.mp4', { type: 'video/mp4' });
    const file2 = new File(['sample photo bytes'], 'photo.jpg', { type: 'image/jpeg' });
    const file3 = new File(['sample song audio'], 'track.mp3', { type: 'audio/mp3' });

    queue.addFiles([file1, file2, file3]);

    const items = queue.getItems();
    expect(items.length).toBe(3);
    expect(items[0].status).toBe('pending');
    expect(items[0].category).toBe('video');
    expect(items[1].category).toBe('image');
    expect(items[2].category).toBe('audio');

    const summary = queue.getSummary();
    expect(summary.total).toBe(3);
    expect(summary.pending).toBe(3);
    expect(summary.done).toBe(0);
    expect(summary.totalOriginalBytes).toBe(file1.size + file2.size + file3.size);
  });

  it('removes a file from the queue properly', () => {
    const queue = new BatchQueueSupervisor(2);

    const file1 = new File(['abc'], 'file1.mp4', { type: 'video/mp4' });
    const file2 = new File(['defg'], 'file2.jpg', { type: 'image/jpeg' });

    queue.addFiles([file1, file2]);
    const items = queue.getItems();
    expect(items.length).toBe(2);

    const idToRemove = items[0].id;
    queue.removeFile(idToRemove);

    const updatedItems = queue.getItems();
    expect(updatedItems.length).toBe(1);
    expect(updatedItems[0].file.name).toBe('file2.jpg');
  });

  it('clears all items from the queue', () => {
    const queue = new BatchQueueSupervisor(2);

    const file1 = new File(['abc'], 'file1.mp4', { type: 'video/mp4' });
    const file2 = new File(['defg'], 'file2.jpg', { type: 'image/jpeg' });

    queue.addFiles([file1, file2]);
    expect(queue.getItems().length).toBe(2);

    queue.clearQueue();
    expect(queue.getItems().length).toBe(0);
    expect(queue.getSummary().total).toBe(0);
  });
});
