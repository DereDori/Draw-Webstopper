# Draw-Webstopper

A personal site for daily drawing practice, art studies, and curated resources.

## Language

**Drawing**:
A single photographed piece of art; the atomic unit of History. One photo, one entry.
_Avoid_: Photo, image, upload (those describe the file, not the practice artifact)

**Category**:
A `category` value shared by one or more **Resources**. The "Studies" panel is just the UI name for browsing Categories by their Resource counts — there is no separate Study entity.
_Avoid_: Study, topic, tag

**Resource**:
One entry in `resources.json` — a `pdf`, `tool`, `challenge`, or `to-copy` reference, each belonging to exactly one **Category**.
_Avoid_: Link, item
