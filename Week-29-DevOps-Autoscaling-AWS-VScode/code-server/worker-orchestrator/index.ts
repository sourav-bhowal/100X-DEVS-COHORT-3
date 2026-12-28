import {
  AutoScalingClient,
  SetDesiredCapacityCommand,
  DescribeAutoScalingInstancesCommand,
} from "@aws-sdk/client-auto-scaling";
import express from "express";
import { EC2Client, DescribeInstancesCommand } from "@aws-sdk/client-ec2";

// Create an express app
const app = express();

// Create an AutoScaling client service object
const client = new AutoScalingClient({
  region: "ap-south-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY!,
    secretAccessKey: process.env.AWS_ACCESS_SECRET!,
  },
});

const ec2Client = new EC2Client({
  region: "ap-south-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY!,
    secretAccessKey: process.env.AWS_ACCESS_SECRET!,
  },
});

// Define a type for the machine object
type Machine = {
  ip: string;
  status: string;
  projectId?: string;
};

// Define an array to store all the machines
const ALL_MACHINES: Machine[] = [];

// Define a function to refresh the machines array
async function refreshMachines() {
  const command = new DescribeAutoScalingInstancesCommand();
  const data = await client.send(command);

  const ec2InstanceCommand = new DescribeInstancesCommand({
    InstanceIds: data.AutoScalingInstances?.map(
      (instance) => instance.InstanceId as string
    ),
  });

  const ec2InstanceData = await ec2Client.send(ec2InstanceCommand);
  // Print the public IP of the instances
  console.log(
    ec2InstanceData.Reservations?.map((reservation) =>
      reservation.Instances?.map((instance) => {
        console.log(instance.PublicDnsName);
      })
    )
  );

  // Add all the machines to the array
  data.AutoScalingInstances?.forEach((instance) => {
    ALL_MACHINES.push({
      ip: instance.InstanceId as string,
      status: instance.LifecycleState as string,
    });
  });
}

// Call the refreshMachines function to populate the machines array
refreshMachines();

// Set an interval to refresh the machines array every 10 seconds
setInterval(() => {
  refreshMachines();
}, 10 * 1000);

// Define a route to handle incoming requests
app.get("/:projectId", async (req, res) => {
  const projectId = req.params.projectId;

  // Find a machine that is not busy
  const idleMachine = ALL_MACHINES.find((machine) => machine.status === "IDLE");

  // If no machines are available, send an error response
  if (!idleMachine) {
    res.status(400).send("No machines available");
    return;
  }

  // If a machine is available, mark it as busy and assign the project ID to it
  idleMachine.status = "BUSY";
  idleMachine.projectId = projectId;

  // Create a command to set the desired capacity of the AutoScaling group
  const command = new SetDesiredCapacityCommand({
    AutoScalingGroupName: "vscode-auto-scaling-group",
    DesiredCapacity:
      ALL_MACHINES.length +
      (10 - ALL_MACHINES.filter((m) => m.status === "BUSY").length), // Increase the desired capacity by 1 to launch a new machine if all are busy and the desired capacity is less than 5
  });

  // Send the command to the AutoScaling service
  await client.send(command);

  // Send the IP of the machine to the client
  res.send({
    ip: idleMachine.ip,
  });
});

// Define a route to handle the destroy a machine request


// Start the server on port 9000
app.listen(9000, () => {
  console.log("Server running on port 9000");
});
