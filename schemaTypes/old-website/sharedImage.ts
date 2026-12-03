import {defineField, defineType} from 'sanity'
import type {ValidationContext} from 'sanity'

// Web-performance / quality thresholds for images used on the website.
const MAX_FILE_SIZE_MB = 5 // hard block — this will make the site noticeably slow
const WARN_FILE_SIZE_MB = 1 // soft warning — fine to publish, but should be compressed
const MIN_WIDTH_PX = 1000 // soft warning — below this it will look soft/blurry on large screens

type ImageValue = {asset?: {_ref?: string}} | undefined

async function fetchAssetMeta(image: ImageValue, context: ValidationContext) {
  const ref = image?.asset?._ref
  if (!ref) return null
  const client = context.getClient({apiVersion: '2023-01-01'})
  return client.fetch<{size?: number; width?: number; height?: number} | null>(
    `*[_id == $id][0]{ size, "width": metadata.dimensions.width, "height": metadata.dimensions.height }`,
    {id: ref},
  )
}

export const sharedImage = defineType({
  name: 'sharedImage',
  type: 'document',
  title: 'Shared Image',
  fields: [
    { name: 'title', type: 'string', title: 'Image Title' },
    {
      name: 'image',
      type: 'image',
      title: 'Image',
      description:
        'Aanbevolen: minimaal 1000px breed, en onder de 1MB (comprimeer bijv. via tinypng.com of squoosh.app). Boven 5MB wordt de upload geweigerd.',
      options: { hotspot: true },
      validation: (Rule) => [
        Rule.required(),

        // Hard block: a file this large will make the website noticeably slow.
        Rule.custom(async (image, context) => {
          const asset = await fetchAssetMeta(image as ImageValue, context)
          if (!asset?.size) return true
          const sizeMB = asset.size / (1024 * 1024)
          if (sizeMB > MAX_FILE_SIZE_MB) {
            return `Dit bestand is ${sizeMB.toFixed(1)}MB — dat is groter dan de limiet van ${MAX_FILE_SIZE_MB}MB en maakt de website traag. Comprimeer de afbeelding (bijv. via tinypng.com of squoosh.app) en upload 'm opnieuw.`
          }
          return true
        }).error(),

        // Soft warnings: still allowed to publish, but flagged so the editor
        // can make an informed call (small icon crops, logos, etc. are fine).
        Rule.custom(async (image, context) => {
          const asset = await fetchAssetMeta(image as ImageValue, context)
          if (!asset) return true

          const notes: string[] = []

          if (asset.size) {
            const sizeMB = asset.size / (1024 * 1024)
            if (sizeMB > WARN_FILE_SIZE_MB) {
              notes.push(
                `Bestand is ${sizeMB.toFixed(1)}MB. Voor een snel ladende website wordt aangeraden onder ${WARN_FILE_SIZE_MB}MB te blijven.`,
              )
            }
          }

          if (asset.width && asset.width < MIN_WIDTH_PX) {
            notes.push(
              `Afbeelding is maar ${asset.width}px breed. Gebruik bij voorkeur minimaal ${MIN_WIDTH_PX}px breed, anders oogt 'ie onscherp op grote schermen.`,
            )
          }

          return notes.length ? notes.join(' ') : true
        }).warning(),
      ],
    },
    defineField({
      name: 'captionType',
      title: 'Caption & Alternative text',
      type: 'internationalizedArrayCaptionType',
      description:
        'Alt-tekst is verplicht — dit is ook belangrijk voor SEO en toegankelijkheid (screenreaders).',
      validation: (Rule) => Rule.required().min(1),
    }),
  ],
})
