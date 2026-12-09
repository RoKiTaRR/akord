import { defaultSchema } from 'rehype-sanitize';

export const lyricsSanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    span: [['className', 'chord-token', 'chord-placement', 'chord-syllable']],
  },
};
