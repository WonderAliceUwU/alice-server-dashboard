# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Publishing a Docker image

The repository ships with `scripts/publish-docker.sh`. It builds the multi-stage Dockerfile, tags the image with whatever repo and tag you pass, and pushes it to Docker Hub (or another registry) so a TrueNAS host can pull it later.

1. Provide the target repository and tag as environment variables or CLI flags. Example:

```
DOCKER_REPO=alice/truenas-dashboard DOCKER_TAG=v1.0 ./scripts/publish-docker.sh
```

2. Supply credentials if the CLI is not already authenticated:

```
DOCKER_USERNAME=alice DOCKER_PASSWORD=⌛ ./scripts/publish-docker.sh --repo alice/truenas-dashboard --tag v1.0
```

3. After a successful push the script prints the pull command. Run that on TrueNAS (or any other Docker host) to download the image:

```
docker pull alice/truenas-dashboard:v1.0
```

If you need to push to another registry, pass `--registry` and include the registry hostname in `DOCKER_REPO`. The script logs in and out automatically when username/password are provided.
