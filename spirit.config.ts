export default {
	assets: {
		fileKey: 'UMd06VnGrAE5xheb4C8QEg',
		branch: 'feature/figma-icons-sync-{brand}',
		commitMessage: 'chore(icons): sync {brand} icons from Figma',
		pullRequestTitle: 'chore(icons): sync {brand} icons from Figma',
		targets: [
			{
				brand: 'Spirit',
				out: 'packages/icons/src/svg',
				assets: ['icons'],
			},
			{
				brand: 'Jobs',
				out: 'test-output/jobs/svg',
				assets: ['icons', 'benefit-icons', 'flag-icons'],
			},
		],
	},
	tokens: {
		targets: [
			{
				fileKey: 'BXRF3VABXQm2TGkL0nwS4i',
				brand: 'Spirit',
				out: 'packages/design-tokens/src',
				fontReplacements: [{ search: "'Roboto Mono', sans-serif", replace: "'Roboto Mono', monospace" }],
			},
			{
				fileKey: 'BXRF3VABXQm2TGkL0nwS4i',
				brand: 'Spirit',
				out: 'test-output/tokens-copy',
				branch: 'chore/tokens-copy-{slug}',
				commitMessage: 'chore(tokens): sync {brand} tokens copy from Figma',
				pullRequestTitle: 'chore(tokens): sync {brand} tokens copy from Figma',
				fontReplacements: [{ search: 'Inter', replace: 'General Sans' }],
			},
			{
				fileKey: 'QhASenvFNloKPoeOXWy2xQ',
				brand: 'Jobs',
				out: 'test-output/jobs-tokens',
			},
		],
	},
};
