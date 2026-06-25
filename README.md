# AWS S3 Static Site — Pulumi Organization Template

A Pulumi [organization template](https://www.pulumi.com/docs/idp/concepts/organization-templates/)
that provisions a versioned, encrypted Amazon S3 bucket configured for static website
hosting. Once published, members of your Pulumi organization can scaffold a new project
from it through the **New Project** wizard in the Pulumi Cloud console or via
`pulumi new`.

## What it creates

- An S3 bucket (`aws.s3.BucketV2`) with `forceDestroy` enabled for easy teardown
- Object versioning (toggleable via config)
- Server-side encryption (AES256)
- A static website configuration with a configurable index document

## Template inputs

These are declared under `template.config` in [`Pulumi.yaml`](./Pulumi.yaml) and are
prompted for when a user instantiates the template:

| Config key          | Description                                   | Default      |
| ------------------- | --------------------------------------------- | ------------ |
| `aws:region`        | AWS region to deploy into                     | `us-west-2`  |
| `bucketNamePrefix`  | Prefix used to generate the bucket name       | `my-site`    |
| `indexDocument`     | Index document served for the site            | `index.html` |
| `enableVersioning`  | Whether to enable object versioning           | `true`       |

> `${PROJECT}` and `${DESCRIPTION}` in `Pulumi.yaml` and `package.json` are placeholders
> that Pulumi substitutes with the user's chosen project name and description at
> instantiation time.

## Project layout

```
template-example/
├── Pulumi.yaml      # Project + template metadata (the template.* section)
├── index.ts         # The Pulumi program
├── package.json     # Node dependencies
├── tsconfig.json    # TypeScript compiler options
├── .gitignore
└── README.md
```

---

## Publishing

There are two ways to make this template available to your organization. Pick whichever
fits your workflow — you can use both.

### Option 1 — Publish via CLI (registry-backed)

Publishes an immutable, versioned copy directly into your organization's Private
Registry. Good when you want explicit version control and don't want to maintain a
separate repo connection.

**Prerequisites**

- Pulumi CLI logged in to Pulumi Cloud (`pulumi login`)
- Membership in the target organization

**Publish**

```bash
# From anywhere, point at the template directory:
pulumi template publish ./template-example \
  --name aws-s3-static-site \
  --version 1.0.0
```

- `--name` — the template's identifier in the registry
- `--version` — semantic version (e.g. `1.0.0`). Each published version is **immutable**;
  ship changes as a new version (`1.0.1`, `1.1.0`, …).

To publish a new version later, bump `--version` and run the command again:

```bash
pulumi template publish ./template-example --name aws-s3-static-site --version 1.1.0
```

Once published, it appears under your organization's templates and can be used with:

```bash
pulumi new aws-s3-static-site
```

### Option 2 — Publish via VCS connection (repo-backed)

Sources the template on-demand directly from a GitHub or GitLab repository. Good when you
want the template to track a branch and update without re-publishing.

**Prerequisites**

- This template committed and pushed to a GitHub or GitLab repository your organization
  can access
- Organization admin access to configure the integration

**Steps**

1. Push this directory to a VCS repository. The `Pulumi.yaml` with its `template:` section
   must live at the path you'll register (repo root or a subdirectory).
2. In the Pulumi Cloud console, go to your organization's
   **Settings → Integrations** (Templates / Source).
3. Add a template source using the form:

   ```
   github.com/<owner>/<repo>/<optional-subdirectory>
   ```

   For example, if this template lives in a `templates/aws-s3-static-site` subdirectory:

   ```
   github.com/my-org/pulumi-templates/templates/aws-s3-static-site
   ```

4. Save. Pulumi fetches the template on demand, so pushes to the connected branch are
   reflected without a separate publish step.

After connecting, the template shows up in the **New Project** wizard for organization
members and can be used with `pulumi new`.

---

## Validating locally before publishing

You can confirm the template instantiates correctly before publishing:

```bash
# Scaffold a throwaway project from the local directory
mkdir /tmp/try-template && cd /tmp/try-template
pulumi new /path/to/template-example

# Then preview
pulumi preview
```

## Notes

- The `template.metadata.cloud: aws` value enables cloud filtering in the New Project
  wizard. Recognized values are `aws`, `azure`, `gcp`, and `kubernetes`.
- Mark any sensitive config inputs with `secret: true` under `template.config` so Pulumi
  stores them encrypted.
