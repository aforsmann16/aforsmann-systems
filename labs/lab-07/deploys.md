# Lab 7 Deploys

- **Pull request:** https://github.com/aforsmann16/aforsmann-systems/pull/3
- **Visible change:** added "Find a foster dog that fits your life." under the title on the main screen
- **Preview URL:** https://aforsmann-systems-d11d-gpsl4gmay-ateam-0d71.vercel.app/
- **Production URL:** https://aforsmann-systems-d11d.vercel.app

## Rollback

1. Merged PR #3. The live site showed the subtitle.
2. Rolled back in Vercel to the deployment "Merge pull request #2 from aforsmann16/ci/tests". The subtitle was gone from the live site.
3. Put the PR #3 deployment back in production. The subtitle was on the live site again.
