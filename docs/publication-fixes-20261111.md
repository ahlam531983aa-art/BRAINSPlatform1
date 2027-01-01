# Credits placement, publication visibility, and file reading

## Implemented
- Browser initialization now uses this remixed project's OnSpace Cloud URL, not the previous project's configuration endpoint. Old environment connections are ignored without changing environment files.
- Development credits render inside the footer immediately before the copyright line, using the managed name, biography and photo. No biography or photo is fabricated.
- On the owner's next administration visit, the existing seed initialization and a one-time owner-authorized credits-placement routine enable the section and its dropdown entry. Subsequent visibility choices remain editable.
- Section management links directly to the credits name, biography and photo editor. Public navigation also includes the credits editor for the owner.
- The home scientific-production section displays actual published library sources, research records and society reports. Both library research and research-record entries are listed on the public research page.
- New publication and research forms use published as the initial status, but file-publication rights still require explicit confirmation. Draft, hidden and archived entries remain excluded. Existing drafts are not automatically published.
- The reader exchanges stored private-bucket references for 15-minute signed URLs after server-side publication or owner/editor checks. It recognizes public, signed and authenticated storage URL shapes. No consent documents enter this reader.
- References to previous-project storage are resolved only if the matching object exists in the current project's storage. Missing objects produce an actionable re-upload message; the implementation does not fetch private files from another project.
- The server infers file type from its stored filename. The client uses this type to select PDF, Office, video or image preview.
- Successful CMS saves invalidate active data immediately and notify same-origin tabs. Other devices poll a public revision timestamp every three seconds and refresh only when that timestamp changes. Polling does not expose audit entries or private user information.

## Verification actually performed
- Fetched this project's public-config endpoint and verified that it returns this project's URL and public anonymous configuration.
- Database read-only inventory: zero current user profiles, owner roles, managed people, CMS publications, research records and uploaded reading documents were present at inspection time.
- Verified RLS is enabled on research records, the revision RPC is available to visitors, and publication/credits write RPCs are not executable anonymously.
- Created functions and future triggers only; no existing user content, accounts, storage objects or publication statuses were changed through SQL tools.

## Still requires an authenticated browser check
- Sign in or verify the owner email in this remixed project's own authentication system; accounts and storage from the previous project were not copied by these changes.
- Open administration once to initialize existing approved credits seed data, then save the real biography/photo.
- Upload an authorized PDF, save as published, open it on the home page and corresponding public page in a signed-out browser.
- Edit and hide a published source while another tab/device is open, and verify immediate same-origin updates and approximately three-second remote refresh.
- Browser PDF rendering, actual file uploads and end-to-end owner saves were not executed in this session. No existing files were available to test.
