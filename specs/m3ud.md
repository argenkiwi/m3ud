# Program Specifications

This program downloads audio files specified in an M3U playlist. It takes an M3U file path as a command-line argument, optionally resolves khinsider URLs to direct download links, then downloads all files to a local folder.

## Nodes

### Check M3U File
- Initial node of the application.
- Reads the file path from the first command-line argument.
- If no path is provided, or if the path does not have a `.m3u` extension, or if the file does not exist or is not a regular file, it records and prints the error (outcome `Invalid`, routed to the end); the program exits with status 1.
- If valid, it stores the path in state and outcome `Valid` leads to `readM3uFile`.

### Read M3U File
- Reads the M3U file at the stored path.
- Parses each line, ignoring empty lines and comment lines (starting with `#`).
- Stores the extracted URLs in state and prints them.
- If any URL starts with `https://downloads.khinsider.com/game-soundtracks`, outcome `NeedsResolve` leads to `promptResolve`.
- Otherwise, outcome `Direct` leads to `promptDownload`.

### Prompt Resolve
- Displays: `Some URLs require resolution. Proceed? (y/n)`.
- Asks again until the user enters `y`/`yes` or `n`/`no`; end of input counts as `n`.
- If `y`/`yes`, outcome `Yes` leads to `resolveUrls`.
- If `n`/`no`, outcome `No` ends the program.

### Resolve URLs
- Replaces each khinsider URL with the direct download link found on its track page; other URLs are kept as they are.
- All resolutions run in parallel.
- Stores the resolved URLs in state (outcome `Resolved` leads to `saveM3uFile`).

### Save M3U File
- Overwrites the original playlist with the resolved URLs, one per line.
- Prints the saved file path and the URL list.
- Outcome `Saved` leads to `promptDownload`.

### Prompt Download
- Displays: `Proceed with download? (y/n)`.
- Asks again until the user enters `y`/`yes` or `n`/`no`; end of input counts as `n`.
- If `y`/`yes`, outcome `Yes` leads to `downloadFiles`.
- If `n`/`no`, outcome `No` ends the program.

### Download Files
- Creates an output folder next to the playlist, named after the playlist without its extension.
- Downloads all URLs into the output folder in parallel.
- Removes the original playlist.
- Points the stored path at `<output folder>/playlist.m3u` and replaces the URLs with `file://` URIs of the downloaded files.
- Outcome `Downloaded` leads to `saveLocalM3uFile`.

### Save Local M3U File (`saveLocalM3uFile`)
- The same node as Save M3U File, wired under a second name so it ends the program, writing the local playlist of downloaded files.
- Prints the saved file path and the URL list, then ends the program (outcome `Saved`).

## Environment

Nodes perform side effects only through three ports, implemented by `SystemEnv` and, in tests, `ScriptedEnv`:
- `Console`: `print`, `printError`, `confirm`.
- `Files`: `isFile`, `readText`, `writeText`, `mkdir`, `remove`.
- `Remote`: `resolveTrack` (khinsider page to direct link), `download`.

## Shared State

The shared state consists of:
- `args`: The command-line arguments (`process.argv.slice(2)`).
- `m3uFilePath`: The path to the M3U file being processed.
- `urls`: The list of URLs extracted from or written to the M3U file.
- `error`: Why the program stopped, if it stopped because the playlist argument was invalid; empty otherwise.