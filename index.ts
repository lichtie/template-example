import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";

const config = new pulumi.Config();
const bucketNamePrefix = config.get("bucketNamePrefix") ?? "my-site";
const indexDocument = config.get("indexDocument") ?? "index.html";
const enableVersioning = config.getBoolean("enableVersioning") ?? true;

// A versioned, encrypted S3 bucket to host a static website.
const bucket = new aws.s3.BucketV2(`${bucketNamePrefix}-bucket`, {
    forceDestroy: true,
});

new aws.s3.BucketVersioningV2("versioning", {
    bucket: bucket.id,
    versioningConfiguration: {
        status: enableVersioning ? "Enabled" : "Suspended",
    },
});

new aws.s3.BucketServerSideEncryptionConfigurationV2("encryption", {
    bucket: bucket.id,
    rules: [{
        applyServerSideEncryptionByDefault: {
            sseAlgorithm: "AES256",
        },
    }],
});

const website = new aws.s3.BucketWebsiteConfigurationV2("website", {
    bucket: bucket.id,
    indexDocument: {
        suffix: indexDocument,
    },
});

// Export the bucket name and the website endpoint URL.
export const bucketName = bucket.bucket;
export const websiteUrl = pulumi.interpolate`http://${website.websiteEndpoint}`;
