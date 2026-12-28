const cluster = require("cluster");
const os = require("os");

const numCPUs = os.cpus().length; // get the number of CPUs
const target = 1_000_000_000_0; // 1 Billion
const chunkSize = Math.floor(target / numCPUs); // 100 million

if (cluster.isPrimary) {
  let startTime = Date.now(); // start time
  let totalSum = 0; // total sum
  let completedWorkers = 0; // completed workers

  // loop through the number of CPUs
  for (let i = 0; i < numCPUs; i++) {
    const worker = cluster.fork(); // fork a worker process
    const start = i * chunkSize; // start from 0 for the first worker
    const end = i === numCPUs - 1 ? target : (i + 1) * chunkSize - 1; // end at 99,999,999 for the last worker

    // send the start and end values to the worker
    setTimeout(() => {
      worker.send({ start, end });
    }, 100);

    // listen for messages from the worker
    worker.on("message", (msg) => {
      totalSum += msg.partialSum; // add the partial sum to the total sum
      completedWorkers++; // increment the completed workers

      // if all workers have completed, log the total sum and the time taken
      if (completedWorkers === numCPUs) {
        let endTime = Date.now();
        console.log(`Total sum: ${totalSum}`);
        console.log(`Total time taken = ${endTime - startTime}ms`);
        process.exit();
      }
    });
  }
} else {
  // listen for messages from the primary process
  process.on("message", (msg) => {
    const { start, end } = msg; // get the start and end values
    let partialSum = 0; // initialize the partial sum

    // calculate the partial sum from start to end
    for (let i = start; i <= end; i++) {
      partialSum += i;
    }

    // send the partial sum to the primary process
    process.send({ partialSum: partialSum.toString() });
  });
}
