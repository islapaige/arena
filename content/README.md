# How to add an expert interview

Open `experts.json` and copy one of the blocks between `{` and `}`. Then fill it in:

| Field | What to write | Example |
|---|---|---|
| `id` | A short name with no spaces | `"dra-mora"` |
| `placeholder` | `false` for a real interview | `false` |
| `name` | Their name | `"Dra. Ana Mora"` |
| `role` | What they do, in Spanish and English | `{ "es": "Dermatóloga", "en": "Dermatologist" }` |
| `quote` | Their best sentence, in Spanish and English | |
| `photo` | Optional. Put the photo in `public/experts/` and write its file name. Leave `""` for no photo. | `"ana.jpg"` |
| `video` | Optional. A YouTube link. Leave `""` for no video. | `"https://youtu.be/abc123"` |

Remember the commas: there's a `,` between blocks, but not after the last one.
Ask the person before using their photo, name or video.
