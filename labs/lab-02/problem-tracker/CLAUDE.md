# Problem Tracker

## Project Overview

A lightweight personal log for capturing and reviewing recurring problems.

## Development Notes

- No frameworks and no build step: everything stays in index.html.
- Never store data on a server; localStorage only.
- Preserve access to existing saved problems when changing their data format.
- If saved data can't be loaded, never write over it. Blocking new saves is deliberate, so it isn't a bug to work around.
