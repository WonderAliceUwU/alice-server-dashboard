#!/usr/bin/env bash
set -euo pipefail

readonly prog_name=$(basename "$0")

usage() {
  cat <<USAGE
Usage: $prog_name --repo <docker-repo> [options]

Required:
  --repo <docker-repo>     Docker repository to push (example: alice/truenas-dashboard).

Options:
  --tag <tag>              Tag pushed image (default: ${DOCKER_TAG:-latest}).
  --context <path>         Build context directory (default: current repo).
  --dockerfile <path>      Dockerfile to use (default: Dockerfile).
  --username <user>        Username for docker login (falls back to DOCKER_USERNAME).
  --password <secret>      Password for docker login (falls back to DOCKER_PASSWORD).
  --registry <url>         Registry to log into (default: ${DOCKER_REGISTRY:-docker.io}).
  --help                   Show this help and exit.

Environment variables can be used instead of options for repo, tag, username, password, and registry
(DOCKER_REPO, DOCKER_TAG, DOCKER_USERNAME, DOCKER_PASSWORD, DOCKER_REGISTRY).
USAGE
  exit 1
}

repo="${DOCKER_REPO:-}"
tag="${DOCKER_TAG:-latest}"
build_context="${BUILD_CONTEXT:-.}"
dockerfile="${DOCKERFILE:-Dockerfile}"
registry="${DOCKER_REGISTRY:-docker.io}"
username="${DOCKER_USERNAME:-}"
password="${DOCKER_PASSWORD:-}"

while [[ $# -gt 0 ]]; do
  case $1 in
    --repo)
      repo="$2"
      shift 2
      ;;
    --tag)
      tag="$2"
      shift 2
      ;;
    --context)
      build_context="$2"
      shift 2
      ;;
    --dockerfile)
      dockerfile="$2"
      shift 2
      ;;
    --username)
      username="$2"
      shift 2
      ;;
    --password)
      password="$2"
      shift 2
      ;;
    --registry)
      registry="$2"
      shift 2
      ;;
    --help|-h)
      usage
      ;;
    *)
      echo "Unknown option $1"
      usage
      ;;
  esac
done

if [[ -z "$repo" ]]; then
  echo 'Docker repository is required.'
  usage
fi

image_tag="$repo:$tag"

echo "Building $image_tag from $dockerfile (context: $build_context)."

docker build --file "$dockerfile" --tag "$image_tag" "$build_context"

login_done=false
if [[ -n "$username" && -n "$password" ]]; then
  echo "Logging into $registry as $username."
  printf '%s' "$password" | docker login "$registry" --username "$username" --password-stdin
  login_done=true
fi

if docker push "$image_tag"; then
  echo "Successfully pushed $image_tag."
  if [[ "$login_done" == true ]]; then
    docker logout "$registry" >/dev/null 2>&1 || true
  fi
  echo "Pull command for TrueNAS: docker pull $image_tag"
  exit 0
else
  echo "Failed to push $image_tag."
  exit 1
fi
