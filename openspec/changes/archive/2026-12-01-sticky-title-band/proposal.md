# Proposal

## Why

The column titles that stay below the header (REQ-058) sat on a light band. Between the dark header, the light band and the rows passing underneath a slit was visible, and the band did not match the design.

## What Changes

- **Title band (REQ-058).** While a list runs under the header, its column titles become a dark band in the colour of the header across the whole width, with an orange edge and a short shadow below, as if the header got a second row. There is no gap between header and band.
- Before the list reaches the header, the titles look as before.
- The height of the header is measured with its fractions, so no slit of a pixel remains with a scaled display.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `interface`: the titles that stay visible form one band with the header.

## Impact

- Frontend: styles, `app.ts` marks the titles of a list under the header, component test.
- No change to the backend.
