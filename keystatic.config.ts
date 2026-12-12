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

// Copy blocks shared by the long pages (/ai, case studies)
function sectionHead(label: string) {
  return fields.object(
    {
      heading: fields.text({ label: 'Heading' }),
      kicker: fields.text({ label: 'Intro line', description: 'Optional; shown under the heading.', multiline: true }),
    },
    { label }
  );
}

// Rich text stored inside the page's data file: paragraphs, bold, italic, code, links and lists
function rich(label: string, description?: string) {
  return fields.markdoc.inline({
    label,
    description,
    options: { heading: false, image: false, table: false, codeBlock: false, divider: false, blockquote: false },
  });
}

function textList(label: string, itemLabel = 'Item') {
  return fields.array(fields.text({ label: itemLabel, multiline: true }), {
    label,
    itemLabel: (props) => props.value || `New ${itemLabel.toLowerCase()}`,
  });
}

const mapRegion = (label: string) =>
  fields.object(
    {
      name: fields.text({ label: 'Name' }),
      label: fields.text({ label: 'Label on the map', description: 'Use | for a line break, e.g. THE|AGENT.' }),
      access: fields.text({ label: 'Access line' }),
      text: fields.text({ label: 'Details', multiline: true }),
    },
    { label }
  );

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
        receiptsLabel: fields.text({ label: 'Receipts strip: label', description: 'e.g. RECEIPTS' }),
        receipts: fields.array(
          fields.object({
            lead: fields.text({ label: 'Bold lead', description: 'Optional; shown in bold before the text.' }),
            text: fields.text({ label: 'Text', validation: { isRequired: true } }),
            url: fields.text({ label: 'URL' }),
          }),
          { label: 'Receipts strip', itemLabel: (props) => `${props.fields.lead.value} ${props.fields.text.value}`.trim() || 'New receipt' }
        ),
        climbHeading: fields.text({ label: 'Climb: heading' }),
        climbKicker: fields.text({ label: 'Climb intro', multiline: true }),
        climbFootnote: fields.text({ label: 'Climb: note under the levels' }),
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
            label: fields.text({ label: 'Small label', description: 'Shown where the dates go, e.g. YOUR TEAM' }),
            title: fields.text({ label: 'Title' }),
            body: fields.text({ label: 'Body', multiline: true }),
            linkLabel: fields.text({ label: 'Link label' }),
            linkUrl: fields.text({ label: 'Link URL' }),
          },
          { label: 'Climb: next level' }
        ),
        pillarsHeading: fields.text({ label: "What I'd bring: heading" }),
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
        longReadsHeading: fields.text({ label: 'Long reads: heading' }),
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
        workHeading: fields.text({ label: 'Work history: heading', description: 'The jobs come from the Experience singleton.' }),
        beforeCodeTitle: fields.text({ label: 'Before code: title' }),
        beforeCodeDates: fields.text({ label: 'Before code: dates', description: 'e.g. UNTIL 2019' }),
        beforeCode: fields.text({ label: 'Before code (work history footnote)', multiline: true }),
        alsoBuiltHeading: fields.text({ label: 'Also built: heading', description: 'The cards are the featured items in Projects.' }),
        alsoBuiltLinkLabel: fields.text({ label: 'Also built: link to /projects' }),
        roomsHeading: fields.text({ label: 'Rooms: heading' }),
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
        metaDescription: fields.text({ label: 'Meta Description', multiline: true }),
        intro: fields.text({ label: 'Intro', multiline: true }),
        caseStudyHeading: fields.text({ label: 'Case study: heading', description: 'The cards are the homepage long reads that link under /projects/.' }),
        highlightsHeading: fields.text({ label: 'Highlights: heading', description: 'Featured projects.' }),
        restHeading: fields.text({ label: 'Everything else: heading' }),
        caseStudyLinkLabel: fields.text({ label: 'Case study link label', description: 'Shown on rows that have a case study, e.g. Case study →' }),
        items: fields.array(
          fields.object({
            name: fields.text({ label: 'Name', validation: { isRequired: true } }),
            description: fields.text({ label: 'Description', multiline: true }),
            url: fields.url({ label: 'URL' }),
            techTags: fields.array(
              fields.text({ label: 'Tag' }),
              { label: 'Tech Tags', itemLabel: (props) => props.value || 'New Tag' }
            ),
            proves: fields.text({
              label: 'What it proves',
              description: 'Shown instead of the description on featured cards.',
              multiline: true,
            }),
            chips: fields.array(fields.text({ label: 'Chip' }), {
              label: 'Highlight chips (first is green)',
              itemLabel: (props) => props.value || 'New chip',
            }),
            caseStudy: fields.text({ label: 'Case study URL', description: 'e.g. /projects/css-daily/' }),
            image: fields.image({
              label: 'Image',
              directory: 'public/images/projects',
              publicPath: '/images/projects/',
            }),
            featured: fields.checkbox({
              label: 'Featured',
              description: 'Shown under "Also built" on the homepage and first on /projects.',
              defaultValue: false,
            }),
          }),
          {
            label: 'Projects',
            itemLabel: (props) => props.fields.name.value || 'New Project',
          }
        ),
      },
    }),
    cssDaily: singleton({
      label: 'Case study: CSS Daily',
      path: 'src/content/cssDaily',
      format: { data: 'json' },
      schema: {
        metaDescription: fields.text({ label: 'Meta Description', multiline: true }),
        title: fields.text({ label: 'Title' }),
        sub: fields.text({ label: 'Intro', multiline: true }),
        heroChips: fields.array(
          fields.object({
            label: fields.text({ label: 'Label', validation: { isRequired: true } }),
            url: fields.text({ label: 'URL' }),
            live: fields.checkbox({ label: 'Green (live)', defaultValue: false }),
          }),
          { label: 'Hero chips', itemLabel: (props) => props.fields.label.value || 'New chip' }
        ),
        quote: fields.text({ label: 'Quote', multiline: true }),
        quoteCite: fields.text({ label: 'Quote source' }),

        glanceHeading: fields.text({ label: 'At a glance: heading' }),
        tiles: fields.array(
          fields.object({
            num: fields.text({ label: 'Big number' }),
            label: fields.text({ label: 'Label' }),
            source: fields.text({ label: 'Small print' }),
          }),
          { label: 'At a glance tiles', itemLabel: (props) => `${props.fields.num.value} ${props.fields.label.value}` }
        ),
        glanceNote: rich('At a glance: note'),

        problemHeading: fields.text({ label: 'Problem: heading' }),
        problem: rich('Problem'),

        loopSection: sectionHead('Loop: heading'),
        loop: fields.array(
          fields.object({
            step: fields.text({ label: 'Step', validation: { isRequired: true } }),
            text: fields.text({ label: 'Text' }),
            question: fields.checkbox({ label: 'Decision step (yellow)', defaultValue: false }),
          }),
          { label: 'Loop steps', itemLabel: (props) => props.fields.step.value || 'New step' }
        ),
        loopBody: rich('Loop: body'),
        firstTry: rich('Loop: first-try result', 'The homepage links here (#first-try).'),

        costSection: sectionHead('Cost: heading'),
        costIntro: rich('Cost: intro'),
        costColumns: fields.object(
          {
            before: fields.text({ label: 'Before column' }),
            after: fields.text({ label: 'After column' }),
          },
          { label: 'Cost table: column headings' }
        ),
        costTable: fields.array(
          fields.object({
            metric: fields.text({ label: 'Metric', validation: { isRequired: true } }),
            before: fields.text({ label: 'Before' }),
            after: fields.text({ label: 'After' }),
            change: fields.text({ label: 'Change' }),
          }),
          { label: 'Cost table', itemLabel: (props) => props.fields.metric.value || 'New row' }
        ),
        costAfter: rich('Cost: after the table'),
        methodologySummary: fields.text({ label: 'Methodology: toggle label' }),
        methodology: textList('Methodology', 'Point'),
        monthlySummary: fields.text({ label: 'Monthly table: toggle label' }),
        monthlyIntro: fields.text({ label: 'Monthly table: intro', multiline: true }),
        monthly: fields.array(
          fields.object({
            period: fields.text({ label: 'Period', validation: { isRequired: true } }),
            provider: fields.text({ label: 'Provider' }),
            spend: fields.text({ label: 'Spend' }),
            puzzles: fields.text({ label: 'Puzzles' }),
            each: fields.text({ label: 'Per puzzle' }),
            day: fields.text({ label: 'Per day' }),
          }),
          { label: 'Monthly table', itemLabel: (props) => props.fields.period.value || 'New month' }
        ),
        monthlyTotal: fields.object(
          {
            spend: fields.text({ label: 'Spend' }),
            puzzles: fields.text({ label: 'Puzzles' }),
            each: fields.text({ label: 'Per puzzle' }),
          },
          { label: 'Monthly table: total row' }
        ),
        monthlyNote: fields.text({ label: 'Monthly table: note', multiline: true }),

        callsHeading: fields.text({ label: 'Calls I made: heading' }),
        callsIntro: fields.text({ label: 'Calls I made: intro', multiline: true }),
        calls: fields.array(
          fields.object({
            when: fields.text({ label: 'When' }),
            title: fields.text({ label: 'Title', validation: { isRequired: true } }),
            text: fields.text({ label: 'What I decided', multiline: true }),
            why: fields.text({ label: 'Why (optional)', multiline: true }),
          }),
          { label: 'Calls I made', itemLabel: (props) => props.fields.title.value || 'New call' }
        ),

        cloudflareSection: sectionHead('Cloudflare: heading'),
        cloudflareIntro: rich('Cloudflare: intro'),
        beforeAfter: fields.array(
          fields.object({
            what: fields.text({ label: 'What', validation: { isRequired: true } }),
            before: fields.text({ label: 'Before' }),
            after: fields.text({ label: 'After' }),
          }),
          { label: 'Before and after', itemLabel: (props) => props.fields.what.value || 'New row' }
        ),
        cloudflareCallout: fields.text({ label: 'Cloudflare: callout', multiline: true }),
        phases: fields.array(
          fields.object({
            when: fields.text({ label: 'When' }),
            title: fields.text({ label: 'Title', validation: { isRequired: true } }),
            prs: fields.text({ label: 'PRs', description: 'Shown after "PRs", e.g. #21, #22' }),
            items: textList('What happened', 'Point'),
          }),
          { label: 'Migration phases', itemLabel: (props) => props.fields.title.value || 'New phase' }
        ),

        cpuSection: sectionHead('CPU: heading'),
        cpuBars: fields.array(
          fields.object({
            label: fields.text({ label: 'Label', validation: { isRequired: true } }),
            ms: fields.number({ label: 'Bar length (ms)', validation: { isRequired: true } }),
            value: fields.text({ label: 'Value shown', description: 'e.g. 7–13 ms' }),
            kind: fields.select({
              label: 'Style',
              options: [
                { label: 'Normal', value: 'normal' },
                { label: 'Over the limit (red)', value: 'over' },
                { label: 'The limit', value: 'limit' },
              ],
              defaultValue: 'normal',
            }),
          }),
          { label: 'CPU chart', itemLabel: (props) => props.fields.label.value || 'New bar' }
        ),
        cpuBody: rich('CPU: body'),

        debuggingHeading: fields.text({ label: 'Debugging: heading' }),
        debugging: rich('Debugging'),

        builtHeading: fields.text({ label: 'How I built it: heading' }),
        builtIntro: rich('How I built it: intro'),
        builtCards: fields.array(
          fields.object({
            label: fields.text({ label: 'Label', description: 'e.g. I overruled' }),
            title: fields.text({ label: 'Title', validation: { isRequired: true } }),
            body: rich('Body'),
          }),
          { label: 'How I built it: cards', itemLabel: (props) => props.fields.title.value || 'New card' }
        ),

        playersHeading: fields.text({ label: 'Players: heading' }),
        players: rich('Players'),

        brokenHeading: fields.text({ label: "What's broken: heading" }),
        broken: rich("What's still broken"),

        nextSection: sectionHead('Next: heading'),
        nextIntro: rich('Next: intro'),
        nextLoop: fields.array(
          fields.object({
            title: fields.text({ label: 'Title', validation: { isRequired: true } }),
            text: fields.text({ label: 'Text', multiline: true }),
          }),
          { label: 'Next: numbered steps', itemLabel: (props) => props.fields.title.value || 'New step' }
        ),
        nextBody: rich('Next: after the steps'),
        credits: rich('Credits'),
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
        heroEyebrow: fields.text({ label: 'Eyebrow', description: 'e.g. How I work with AI · updated Dec 2026' }),
        heroTitle: fields.text({ label: 'Headline' }),
        heroSub: fields.text({ label: 'Intro', multiline: true }),
        rulesSection: sectionHead('Rules: heading'),
        rules: fields.array(
          fields.object({
            title: fields.text({ label: 'Rule', validation: { isRequired: true } }),
            text: fields.text({ label: 'Explanation', multiline: true }),
            where: fields.text({ label: 'Where it shows up', description: 'Link text after "Where:".' }),
            url: fields.text({ label: 'Where URL' }),
          }),
          { label: 'Rules', itemLabel: (props) => props.fields.title.value || 'New rule' }
        ),
        mapSection: sectionHead('Map: heading'),
        mapSummaryTitle: fields.text({ label: 'Map: summary title', description: 'Shown before a region is picked.' }),
        mapSummary: fields.text({ label: 'Map: summary', multiline: true }),
        mapRegions: fields.object(
          {
            agent: mapRegion('The agent'),
            workspace: mapRegion('Its workspace'),
            myAccount: mapRegion('My account'),
            otherServices: mapRegion('Other services'),
            notesVault: mapRegion('Notes vault'),
            modelLogins: mapRegion('Model logins'),
            agentGithub: mapRegion("The agent's GitHub"),
            myRepos: mapRegion('My repos'),
            tailnet: mapRegion('Tailnet'),
            internet: mapRegion('The internet'),
          },
          { label: 'Map regions', description: 'The shapes and borders are drawn in code (src/components/ai/ReachMap.astro).' }
        ),
        dayToDayHeading: fields.text({ label: 'Day to day: heading', description: 'The body is the Content field below.' }),
        historySection: sectionHead('History: heading'),
        history: fields.array(
          fields.object({
            version: fields.text({ label: 'Version', description: 'e.g. v0.12' }),
            date: fields.text({ label: 'Date', description: 'e.g. Dec 2026' }),
            tag: fields.select({
              label: 'Tag',
              options: [
                { label: 'NEW', value: 'new' },
                { label: 'BUFF', value: 'buff' },
                { label: 'NERF', value: 'nerf' },
                { label: 'FIX', value: 'fix' },
              ],
              defaultValue: 'new',
            }),
            text: fields.text({ label: 'Note', multiline: true }),
          }),
          { label: 'Patch notes (oldest first)', itemLabel: (props) => `${props.fields.version.value} · ${props.fields.date.value}` }
        ),
        labSection: sectionHead('Agent lab: heading'),
        lab: fields.array(
          fields.object({
            name: fields.text({ label: 'Name', validation: { isRequired: true } }),
            eyebrow: fields.text({ label: 'Status line' }),
            text: fields.text({ label: 'Description', multiline: true }),
            url: fields.text({ label: 'URL' }),
          }),
          { label: 'Agent lab', itemLabel: (props) => props.fields.name.value || 'New experiment' }
        ),
        leaveOutHeading: fields.text({ label: 'Leaving AI out: heading' }),
        leaveOutQuote: fields.text({ label: 'Leaving AI out: quote', multiline: true }),
        leaveOutCite: rich('Leaving AI out: quote source'),
        unsolvedHeading: fields.text({ label: 'Not figured out: heading' }),
        unsolved: fields.array(
          fields.object({
            title: fields.text({ label: 'Lead', description: 'Bold, before the text.' }),
            text: fields.text({ label: 'Text', multiline: true }),
          }),
          { label: 'Not figured out yet', itemLabel: (props) => props.fields.title.value || props.fields.text.value || 'New item' }
        ),
        teachingHeading: fields.text({ label: 'Teaching: heading' }),
        teaching: fields.array(
          fields.object({
            title: fields.text({ label: 'Title', validation: { isRequired: true } }),
            meta: fields.text({ label: 'Where and when', description: 'e.g. Norfolk.js · Apr 2026' }),
            text: fields.text({ label: 'Text', multiline: true }),
          }),
          { label: 'Teaching it', itemLabel: (props) => props.fields.title.value || 'New talk' }
        ),
        sessionZeroSection: sectionHead('Session Zero: heading'),
        sessionZeroIntro: rich('Session Zero: intro'),
        sessionZeroListLabel: fields.text({ label: 'Session Zero: list label' }),
        sessionZeroQuestions: textList('Session Zero: questions', 'Question'),
        toolsHeading: fields.text({ label: 'Tools: heading' }),
        tools: rich('Tools'),
        credit: rich('Credit line'),
        content: fields.markdoc({ label: 'Content (Day to day)' }),
      },
    }),
    now: singleton({
      label: 'Now',
      path: 'src/content/now',
      format: { contentField: 'content' },
      schema: {
        metaDescription: fields.text({ label: 'Meta Description', multiline: true }),
        intro: fields.text({ label: 'Intro' }),
        lastUpdated: fields.date({ label: 'Last Updated' }),
        credit: rich('Credit line', 'Shown at the bottom of the page.'),
        content: fields.markdoc({ label: 'Content' }),
      },
    }),
    blogPage: singleton({
      label: 'Blog page',
      path: 'src/content/blogPage',
      format: { data: 'json' },
      schema: {
        metaDescription: fields.text({ label: 'Meta Description', multiline: true }),
        intro: fields.text({ label: 'Intro' }),
        rssTitle: fields.text({ label: 'RSS feed title' }),
        rssDescription: fields.text({ label: 'RSS feed description' }),
      },
    }),
    uses: singleton({
      label: 'Uses',
      path: 'src/content/uses',
      format: { data: 'json' },
      schema: {
        metaDescription: fields.text({ label: 'Meta Description', multiline: true }),
        intro: fields.text({ label: 'Intro' }),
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
        credit: rich('Credit line', 'Shown at the bottom of the page.'),
      },
    }),
    notFound: singleton({
      label: '404 page',
      path: 'src/content/notFound',
      format: { data: 'json' },
      schema: {
        metaDescription: fields.text({ label: 'Meta Description' }),
        versions: fields.array(
          fields.object({
            name: fields.text({
              label: 'Name',
              description: 'Only shown here, e.g. Default, Halloween, Rainy day.',
              validation: { isRequired: true },
            }),
            active: fields.checkbox({
              label: 'Use this one',
              description: 'The first checked version is live after the next deploy. If none is checked, the first version is.',
              defaultValue: false,
            }),
            heading: fields.text({ label: 'Heading' }),
            message: rich('Message'),
            image: fields.image({
              label: 'Image (optional)',
              directory: 'public/images/404',
              publicPath: '/images/404/',
            }),
            imageAlt: fields.text({
              label: 'Image description',
              description: 'For screen readers. Leave empty if the image is only decoration.',
            }),
            linkLabel: fields.text({ label: 'Button label' }),
            linkUrl: fields.text({ label: 'Button URL', defaultValue: '/' }),
          }),
          {
            label: 'Versions',
            itemLabel: (props) => `${props.fields.name.value || 'New version'}${props.fields.active.value ? ' (live)' : ''}`,
          }
        ),
      },
    }),
    header: singleton({
      label: 'Header',
      path: 'src/content/header',
      format: { data: 'json' },
      schema: {
        ctaLabel: fields.text({ label: 'Button label', description: 'The blue button at the end of the nav. Leave empty to hide it.' }),
        ctaUrl: fields.text({ label: 'Button URL' }),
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
