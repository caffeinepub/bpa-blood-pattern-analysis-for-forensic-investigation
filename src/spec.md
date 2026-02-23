# Specification

## Summary
**Goal:** Fix dataset image loading so users can select and analyze bloodstain pattern images from the built-in dataset.

**Planned changes:**
- Fix the DatasetBrowser component to properly pass selected dataset image URLs to the BpaWorkflow component
- Ensure BpaWorkflow correctly receives and loads dataset images using the existing loadImageFromUrl utility function
- Verify image loading works consistently across all dataset categories (passive, low-velocity, medium-velocity, high-velocity, cast-off, arterial)

**User-visible outcome:** Users can click on any dataset image thumbnail in the DatasetBrowser and have it automatically load into the analysis workflow for region selection and bloodstain pattern analysis.
