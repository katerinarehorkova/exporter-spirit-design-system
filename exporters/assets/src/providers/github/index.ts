export {
  createGitHubApp,
  formatGitHubActionsOutput,
  listAppRepositories,
  mapPool,
  readRepositoryConfigFile,
  type DiscoverTarget,
  type GitHubAppLike,
  type ListedRepository,
  type ReadConfigFile,
} from '@alma-oss/spirit-exporter-shared/github';
export {
  discoverFileKeys,
  discoverPublishTargets,
  discoverSyncTargets,
  type DiscoverPublishTargets,
  type DiscoverSyncTargetsOptions,
} from './discover';
