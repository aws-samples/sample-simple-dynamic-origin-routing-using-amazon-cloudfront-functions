#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';

import { Aspects } from 'aws-cdk-lib';
import { AwsSolutionsChecks } from 'cdk-nag';
import { SimpleDynamicOriginRoutingStack } from '../lib/stack';

const deploymentEnvironment = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: "us-east-1"
}

const app = new cdk.App();

const zoneName = app.node.tryGetContext('zoneName');
const hostedZoneId = app.node.tryGetContext('hostedZoneId');
const recordName = app.node.tryGetContext('recordName');

const missing = [
  !zoneName && 'zoneName',
  !hostedZoneId && 'hostedZoneId',
  !recordName && 'recordName',
].filter(Boolean);

if (missing.length > 0) {
  throw new Error(
    `Missing required CDK context flags: ${missing.join(', ')}. ` +
    `Pass them with: npx cdk synth -c zoneName=example.com -c hostedZoneId=Z1234567890 -c recordName=api`
  );
}

new SimpleDynamicOriginRoutingStack(app, 'SimpleDynamicOriginRoutingStack', {
  env: deploymentEnvironment,
  zoneName,
  hostedZoneId,
  recordName,
});

Aspects.of(app).add(new AwsSolutionsChecks());