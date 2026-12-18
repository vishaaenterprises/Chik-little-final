import { defineField, defineType } from 'sanity'

export const salePopup = defineType({
  name: 'salePopup',
  title: 'Sale Popup',
  type: 'document',

  fields: [
    defineField({
      name: 'title',
      title: 'Popup Title',
      type: 'string',
      initialValue: 'Stock Clearance Sale',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'enabled',
      title: 'Enable Popup',
      type: 'boolean',
      initialValue: false,
      description: 'Turn the website popup on or off.',
    }),

    defineField({
      name: 'poster',
      title: 'Poster Image',
      type: 'image',

      options: {
        hotspot: false,
      },

      description:
        'Upload the promotional poster in JPG, PNG or WebP format.',

      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'altText',
      title: 'Image Alt Text',
      type: 'string',
      initialValue: 'Little Chiku Stock Clearance Sale',
    }),

    defineField({
      name: 'redirectUrl',
      title: 'Redirect URL',
      type: 'string',

      initialValue: '/category/sale',

      description:
        'Enter an internal website path, for example /category/sale',

      validation: (Rule) =>
        Rule.required().custom((value) => {
          if (!value) return 'Redirect URL is required'

          if (
            !value.startsWith('/') ||
            value.startsWith('//') ||
            value.includes('\\') ||
            /[\s\u0000-\u001f]/.test(value)
          ) {
            return 'Enter a valid internal website path'
          }

          return true
        }),
    }),

    defineField({
      name: 'delay',
      title: 'Popup Delay (Seconds)',
      type: 'number',

      initialValue: 2,

      description:
        'How many seconds to wait before showing the popup.',

      validation: (Rule) =>
        Rule.required().integer().min(0).max(60),
    }),
  ],

  preview: {
    select: {
      title: 'title',
      media: 'poster',
      enabled: 'enabled',
    },

    prepare({ title, media, enabled }) {
      return {
        title: title || 'Sale Popup',
        subtitle: enabled
          ? '🟢 Popup Enabled'
          : '🔴 Popup Disabled',
        media,
      }
    },
  },
})