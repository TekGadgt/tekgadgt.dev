import { config, collection, singleton, fields } from '@keystatic/core';
import { ActionButton } from '@keystar/ui/button';
import { Flex } from '@keystar/ui/layout';
import { TextField } from '@keystar/ui/text-field';
import { createElement } from 'react';
import { generatePreviewKey } from './src/lib/draftPreview.ts';

const previewKeyLabel = 'Preview key';
const previewKeyDescription =
  'For drafts only. Generate an unlisted review URL or enter at least 16 URL-safe letters, numbers, hyphens, or underscores.';

function previewKeyField() {
  const field = fields.text({
    label: previewKeyLabel,
    description: previewKeyDescription,
  });

  return {
    ...field,
    Input(props: Parameters<typeof field.Input>[0]) {
      const generate = () => {
        if (
          props.value &&
          !window.confirm('Generate a new preview key? The existing review URL will stop working after the next deployment.')
        ) {
          return;
        }

        props.onChange(generatePreviewKey());
      };

      return createElement(
        Flex,
        { gap: 'regular', alignItems: 'end' },
        createElement(TextField, {
          flex: 1,
          label: previewKeyLabel,
          description: previewKeyDescription,
          value: props.value,
          onChange: props.onChange,
          autoFocus: props.autoFocus,
        }),
        createElement(
          ActionButton,
          { onPress: generate },
          props.value ? 'Regenerate key' : 'Generate key'
        )
      );
    },
  };
}

export default config({
  storage: {
    kind: 'github',
    repo: 'TekGadgt/tekgadgt.dev',
    branchPrefix: 'cms/',
  },
  singletons: {
    homepage: singleton({
      label: 'Homepage',
      path: 'src/content/homepage',
      format: { data: 'json' },
      schema: {
        tagline: fields.text({ label: 'Eyebrow', description: 'Small line above the headline.' }),
        heroHeading: fields.text({ label: 'Headline' }),
        heroHighlight: fields.text({ label: 'Headline highlight', description: 'Second sentence, highlighted.' }),
        bioText: fields.text({ label: 'Intro', multiline: true }),
        statusText: fields.text({ label: 'Status badge', description: 'Leave empty to hide.' }),
        heroLinks: fields.array(
          fields.object({
            label: fields.text({ label: 'Label', validation: { isRequired: true } }),
            url: fields.text({ label: 'URL' }),
          }),
          { label: 'Hero text links', itemLabel: (props) => props.fields.label.value || 'New link' }
        ),
        ctas: fields.array(
          fields.object({
            label: fields.text({ label: 'Label', validation: { isRequired: true } }),
            url: fields.text({ label: 'URL', validation: { isRequired: true } }),
            variant: fields.select({
              label: 'Style',
              options: [
                { label: 'Primary (yellow)', value: 'primary' },
                { label: 'Secondary (blue)', value: 'secondary' },
              ],
              defaultValue: 'primary',
            }),
          }),
          { label: 'Hero buttons', itemLabel: (props) => props.fields.label.value || 'New button' }
        ),
        heroImage: fields.image({
          label: 'Hero Photo',
          directory: 'public/images',
          publicPath: '/images/',
        }),
        receipts: fields.array(
          fields.object({
            lead: fields.text({ label: 'Bold lead', description: 'Optional; shown in bold before the text.' }),
            text: fields.text({ label: 'Text', validation: { isRequired: true } }),
            url: fields.text({ label: 'URL' }),
          }),
          { label: 'Receipts strip', itemLabel: (props) => `${props.fields.lead.value} ${props.fields.text.value}`.trim() || 'New receipt' }
        ),
        climbKicker: fields.text({ label: 'Climb intro', multiline: true }),
        climb: fields.array(
          fields.object({
            dates: fields.text({ label: 'Dates', validation: { isRequired: true } }),
            title: fields.text({ label: 'Title', validation: { isRequired: true } }),
            body: fields.text({ label: 'Body', multiline: true }),
            linkLabel: fields.text({ label: 'Link label' }),
            linkUrl: fields.text({ label: 'Link URL' }),
          }),
          {
            label: 'Climb levels (first = LV 1)',
            itemLabel: (props) => `${props.fields.dates.value}: ${props.fields.title.value}`,
          }
        ),
        climbNext: fields.object(
          {
            title: fields.text({ label: 'Title' }),
            body: fields.text({ label: 'Body', multiline: true }),
            linkLabel: fields.text({ label: 'Link label' }),
            linkUrl: fields.text({ label: 'Link URL' }),
          },
          { label: 'Climb: next level' }
        ),
        pillars: fields.array(
          fields.object({
            verb: fields.text({ label: 'Verb', validation: { isRequired: true } }),
            color: fields.select({
              label: 'Color',
              options: [
                { label: 'Yellow', value: 'primary' },
                { label: 'Blue', value: 'secondary' },
                { label: 'Pink', value: 'tertiary' },
              ],
              defaultValue: 'primary',
            }),
            body: fields.text({ label: 'Body', multiline: true }),
            chips: fields.array(
              fields.object({
                label: fields.text({ label: 'Label', validation: { isRequired: true } }),
                url: fields.text({ label: 'URL' }),
              }),
              { label: 'Proof chips', itemLabel: (props) => props.fields.label.value || 'New chip' }
            ),
          }),
          { label: "What I'd bring", itemLabel: (props) => props.fields.verb.value || 'New pillar' }
        ),
        longReads: fields.array(
          fields.object({
            eyebrow: fields.text({ label: 'Eyebrow' }),
            title: fields.text({ label: 'Title', validation: { isRequired: true } }),
            body: fields.text({ label: 'Body', multiline: true }),
            url: fields.text({ label: 'URL', validation: { isRequired: true } }),
            tags: fields.array(fields.text({ label: 'Tag' }), {
              label: 'Tags',
              itemLabel: (props) => props.value || 'New tag',
            }),
            featured: fields.checkbox({ label: 'Featured', defaultValue: false }),
          }),
          { label: 'Read the long version', itemLabel: (props) => props.fields.title.value || 'New card' }
        ),
        beforeCode: fields.text({ label: 'Before code (work history footnote)', multiline: true }),
        alsoBuilt: fields.array(
          fields.object({
            name: fields.text({ label: 'Name', validation: { isRequired: true } }),
            body: fields.text({ label: 'What it proves', multiline: true }),
            url: fields.text({ label: 'URL' }),
            tags: fields.array(fields.text({ label: 'Tag' }), {
              label: 'Tags (first is highlighted)',
              itemLabel: (props) => props.value || 'New tag',
            }),
          }),
          { label: 'Also built', itemLabel: (props) => props.fields.name.value || 'New project' }
        ),
        roomsKicker: fields.text({ label: 'Rooms intro' }),
        rooms: fields.array(
          fields.object({
            name: fields.text({ label: 'Name', validation: { isRequired: true } }),
            role: fields.text({ label: 'Role and dates', description: 'e.g. Organizer · since Feb 2024' }),
            body: fields.text({ label: 'Body', multiline: true }),
            url: fields.text({ label: 'URL' }),
          }),
          { label: 'Rooms I run', itemLabel: (props) => props.fields.name.value || 'New room' }
        ),
        contactLine: fields.text({ label: 'Closing line' }),
        metaDescription: fields.text({ label: 'Meta Description', multiline: true }),
      },
    }),
    about: singleton({
      label: 'About',
      path: 'src/content/about',
      format: { contentField: 'content' },
      schema: {
        metaDescription: fields.text({ label: 'Meta Description', multiline: true }),
        content: fields.markdoc({ label: 'Content' }),
      },
    }),
    appearances: singleton({
      label: 'Appearances',
      path: 'src/content/appearances',
      format: { data: 'json' },
      schema: {
        items: fields.array(
          fields.object({
            type: fields.select({
              label: 'Type',
              options: [
                { label: 'Talk', value: 'talk' },
                { label: 'Interview', value: 'interview' },
                { label: 'Podcast', value: 'podcast' },
                { label: 'Article', value: 'article' },
                { label: 'Video', value: 'video' },
              ],
              defaultValue: 'talk',
            }),
            title: fields.text({ label: 'Title', validation: { isRequired: true } }),
            outlet: fields.text({ label: 'Outlet/Event' }),
            date: fields.date({ label: 'Date' }),
            url: fields.url({ label: 'URL' }),
            featured: fields.checkbox({ label: 'Featured', defaultValue: false }),
          }),
          {
            label: 'Appearances',
            itemLabel: (props) => props.fields.title.value || 'New Appearance',
          }
        ),
      },
    }),
    projects: singleton({
      label: 'Projects',
      path: 'src/content/projects',
      format: { data: 'json' },
      schema: {
        items: fields.array(
          fields.object({
            name: fields.text({ label: 'Name', validation: { isRequired: true } }),
            description: fields.text({ label: 'Description', multiline: true }),
            url: fields.url({ label: 'URL' }),
            techTags: fields.array(
              fields.text({ label: 'Tag' }),
              { label: 'Tech Tags', itemLabel: (props) => props.value || 'New Tag' }
            ),
            image: fields.image({
              label: 'Image',
              directory: 'public/images/projects',
              publicPath: '/images/projects/',
            }),
            featured: fields.checkbox({ label: 'Featured', defaultValue: false }),
          }),
          {
            label: 'Projects',
            itemLabel: (props) => props.fields.name.value || 'New Project',
          }
        ),
      },
    }),
    community: singleton({
      label: 'Community',
      path: 'src/content/community',
      format: { data: 'json' },
      schema: {
        items: fields.array(
          fields.object({
            orgName: fields.text({ label: 'Organization', validation: { isRequired: true } }),
            role: fields.text({ label: 'Role' }),
            description: fields.text({ label: 'Description', multiline: true }),
            url: fields.url({ label: 'URL' }),
            status: fields.select({
              label: 'Status',
              options: [
                { label: 'Active', value: 'active' },
                { label: 'Past', value: 'past' },
              ],
              defaultValue: 'active',
            }),
            featured: fields.checkbox({ label: 'Featured', defaultValue: false }),
          }),
          {
            label: 'Community Roles',
            itemLabel: (props) => props.fields.orgName.value || 'New Role',
          }
        ),
      },
    }),
    experience: singleton({
      label: 'Experience',
      path: 'src/content/experience',
      format: { data: 'json' },
      schema: {
        items: fields.array(
          fields.object({
            company: fields.text({ label: 'Company', validation: { isRequired: true } }),
            role: fields.text({ label: 'Role', validation: { isRequired: true } }),
            startDate: fields.date({ label: 'Start Date' }),
            endDate: fields.date({ label: 'End Date' }),
            location: fields.text({ label: 'Location' }),
            employmentType: fields.text({ label: 'Employment Type' }),
            summary: fields.text({ label: 'Summary', multiline: true }),
            impact: fields.array(
              fields.text({ label: 'Impact' }),
              { label: 'Impact Items', itemLabel: (props) => props.value || 'New Impact' }
            ),
            tech: fields.array(
              fields.text({ label: 'Technology' }),
              { label: 'Technologies', itemLabel: (props) => props.value || 'New Tech' }
            ),
            url: fields.url({ label: 'URL' }),
            featured: fields.checkbox({ label: 'Featured', defaultValue: false }),
          }),
          {
            label: 'Experience',
            itemLabel: (props) => {
              const company = props.fields.company.value;
              const role = props.fields.role.value;
              return company && role ? `${role} @ ${company}` : 'New Position';
            },
          }
        ),
      },
    }),
    ai: singleton({
      label: 'AI',
      path: 'src/content/ai',
      format: { contentField: 'content' },
      schema: {
        metaDescription: fields.text({ label: 'Meta Description', multiline: true }),
        content: fields.markdoc({ label: 'Content' }),
      },
    }),
    now: singleton({
      label: 'Now',
      path: 'src/content/now',
      format: { contentField: 'content' },
      schema: {
        lastUpdated: fields.date({ label: 'Last Updated' }),
        content: fields.markdoc({ label: 'Content' }),
      },
    }),
    uses: singleton({
      label: 'Uses',
      path: 'src/content/uses',
      format: { data: 'json' },
      schema: {
        categories: fields.array(
          fields.object({
            name: fields.text({ label: 'Category Name', validation: { isRequired: true } }),
            items: fields.array(
              fields.object({
                name: fields.text({ label: 'Name', validation: { isRequired: true } }),
                description: fields.text({ label: 'Description' }),
                url: fields.url({ label: 'URL' }),
              }),
              {
                label: 'Items',
                itemLabel: (props) => props.fields.name.value || 'New Item',
              }
            ),
          }),
          {
            label: 'Categories',
            itemLabel: (props) => props.fields.name.value || 'New Category',
          }
        ),
      },
    }),
    footer: singleton({
      label: 'Footer',
      path: 'src/content/footer',
      format: { data: 'json' },
      schema: {
        email: fields.text({ label: 'Email' }),
        calUrl: fields.url({ label: 'Cal.com URL' }),
        socialLinks: fields.array(
          fields.object({
            platform: fields.text({ label: 'Platform Name', validation: { isRequired: true } }),
            url: fields.url({ label: 'URL', validation: { isRequired: true } }),
            icon: fields.text({
              label: 'Icon Identifier',
              description:
                'Iconify slug. A bare name uses Simple Icons (e.g. "github", "linkedin"). Use "prefix:name" for other sets (e.g. "mdi:linkedin", "tabler:brand-bluesky"). Browse at icon-sets.iconify.design. Leave blank to show the platform name as text.',
            }),
          }),
          {
            label: 'Social Links',
            itemLabel: (props) => props.fields.platform.value || 'New Link',
          }
        ),
      },
    }),
    buttonWall: singleton({
      label: 'Button Wall',
      path: 'src/content/buttonWall',
      format: { data: 'json' },
      schema: {
        buttons: fields.array(
          fields.object({
            label: fields.text({ label: 'Label', validation: { isRequired: true } }),
            image: fields.image({
              label: 'Button Image (88x31)',
              directory: 'public/images/buttons',
              publicPath: '/images/buttons/',
            }),
            url: fields.url({ label: 'URL' }),
            group: fields.select({
              label: 'Group',
              options: [
                { label: 'Mine', value: 'mine' },
                { label: 'Friends', value: 'friends' },
              ],
              defaultValue: 'mine',
            }),
            active: fields.checkbox({ label: 'Active', defaultValue: true }),
          }),
          {
            label: 'Buttons',
            itemLabel: (props) => props.fields.label.value || 'New Button',
          }
        ),
      },
    }),
  },
  collections: {
    posts: collection({
      label: 'Blog Posts',
      slugField: 'title',
      path: 'src/content/posts/*/',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Title', validation: { isRequired: true } } }),
        description: fields.text({ label: 'Description', multiline: true, validation: { isRequired: true } }),
        date: fields.date({ label: 'Date', validation: { isRequired: true } }),
        tags: fields.array(
          fields.text({ label: 'Tag' }),
          { label: 'Tags', itemLabel: (props) => props.value || 'New Tag' }
        ),
        draft: fields.checkbox({ label: 'Draft', defaultValue: false }),
        previewKey: previewKeyField(),
        showAiAssistedMessage: fields.checkbox({
          label: 'Show AI-assisted disclosure',
          description: 'Show a note linking readers to the AI transparency page.',
          defaultValue: true,
        }),
        image: fields.image({
          label: 'Cover Image',
          directory: 'public/images/posts',
          publicPath: '/images/posts/',
        }),
        content: fields.markdoc({
          label: 'Content',
          options: {
            image: {
              directory: 'public/images/posts',
              publicPath: '/images/posts/',
            },
          },
        }),
      },
    }),
  },
});
