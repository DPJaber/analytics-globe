// src/lib/avatarWorkerPool.js
class AvatarWorkerPool {
  constructor(size = 4) {
    this.workers = [];
    this.taskQueue = [];
    this.activeTask = new Map();

    for (let i = 0; i < size; i++) {
      const worker = new Worker("/avatar-worker.js");
      worker.onmessage = (e) => this.handleWorkerMessage(e, worker);
      this.workers.push({ worker, busy: false });
    }
  }

  async generate(seed, style, size) {
    return new Promise((resolve, reject) => {
      this.taskQueue.push({ seed, style, size, resolve, reject });
      this.processQueue();
    });
  }

  processQueue() {
    if (this.taskQueue.length === 0) return;

    const availableWorker = this.workers.find((w) => !w.busy);
    if (!availableWorker) return;

    const task = this.taskQueue.shift();
    availableWorker.busy = true;
    this.activeTask.set(availableWorker.worker, task);

    availableWorker.worker.postMessage({
      seed: task.seed,
      style: task.style,
      size: task.size,
    });
  }

  handleWorkerMessage(e, worker) {
    const task = this.activeTask.get(worker);
    if (!task) return;

    const workerObj = this.workers.find((w) => w.worker === worker);
    if (workerObj) workerObj.busy = false;

    if (e.data.success) {
      task.resolve(e.data.svg);
    } else {
      task.reject(new Error(e.data.error));
    }

    this.activeTask.delete(worker);
    this.processQueue();
  }

  terminate() {
    this.workers.forEach((w) => w.worker.terminate());
  }
}

export const avatarWorkerPool = new AvatarWorkerPool(4);