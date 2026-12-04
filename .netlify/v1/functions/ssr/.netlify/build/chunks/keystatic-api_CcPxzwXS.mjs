import { n as __exportAll } from "./rolldown-runtime_DYf_mQCB.mjs";
import { r as setOnSetGetEnv, t as getEnv$1 } from "./runtime_NJTdZe72.mjs";
import { createElement } from "react";
import { makeGenericAPIRouteHandler } from "@keystatic/core/api/generic";
import { collection, config, fields, singleton } from "@keystatic/core";
import { ActionButton } from "@keystar/ui/button";
import { Flex } from "@keystar/ui/layout";
import { TextField } from "@keystar/ui/text-field";
// \0astro:env/server
/** @returns {string} */
var getEnv = (key) => {
	return getEnv$1(key);
};
var getSecret = (key) => {
	return getEnv(key);
};
setOnSetGetEnv(() => {});
// node_modules/.pnpm/@keystatic+astro@6.0.0_@keystatic+core@0.6.9_@keystar+ui@0.10.0_react-aria@3.50.0_react_029607aa2cc17c8449c6f58c15ad51b9/node_modules/@keystatic/astro/dist/keystatic-astro-api.js
function makeHandler(_config) {
	return async function keystaticAPIRoute(context) {
		var _config$clientId, _config$clientSecret, _config$secret;
		const { body, headers, status } = await makeGenericAPIRouteHandler({
			..._config,
			clientId: (_config$clientId = _config.clientId) !== null && _config$clientId !== void 0 ? _config$clientId : getSecret("KEYSTATIC_GITHUB_CLIENT_ID"),
			clientSecret: (_config$clientSecret = _config.clientSecret) !== null && _config$clientSecret !== void 0 ? _config$clientSecret : getSecret("KEYSTATIC_GITHUB_CLIENT_SECRET"),
			secret: (_config$secret = _config.secret) !== null && _config$secret !== void 0 ? _config$secret : getSecret("KEYSTATIC_SECRET")
		}, { slugEnvName: "PUBLIC_KEYSTATIC_GITHUB_APP_SLUG" })(context.request);
		return new Response(body, {
			status,
			headers
		});
	};
}
// src/lib/draftPreview.ts
var GENERATED_PREVIEW_KEY_LENGTH = 24;
var PREVIEW_KEY_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";
function generatePreviewKey(randomValues = (bytes) => crypto.getRandomValues(bytes)) {
	const bytes = randomValues(new Uint8Array(GENERATED_PREVIEW_KEY_LENGTH));
	return Array.from(bytes, (byte) => PREVIEW_KEY_ALPHABET[byte & 63]).join("");
}
// keystatic.config.ts
var previewKeyLabel = "Preview key";
var previewKeyDescription = "For drafts only. Generate an unlisted review URL or enter at least 16 URL-safe letters, numbers, hyphens, or underscores.";
function previewKeyField() {
	return {
		...fields.text({
			label: previewKeyLabel,
			description: previewKeyDescription
		}),
		Input(props) {
			const generate = () => {
				if (props.value && !window.confirm("Generate a new preview key? The existing review URL will stop working after the next deployment.")) return;
				props.onChange(generatePreviewKey());
			};
			return createElement(Flex, {
				gap: "regular",
				alignItems: "end"
			}, createElement(TextField, {
				flex: 1,
				label: previewKeyLabel,
				description: previewKeyDescription,
				value: props.value,
				onChange: props.onChange,
				autoFocus: props.autoFocus
			}), createElement(ActionButton, { onPress: generate }, props.value ? "Regenerate key" : "Generate key"));
		}
	};
}
var keystatic_config_default = config({
	storage: {
		kind: "github",
		repo: "TekGadgt/tekgadgt.dev",
		branchPrefix: "cms/"
	},
	singletons: {
		homepage: singleton({
			label: "Homepage",
			path: "src/content/homepage",
			format: { data: "json" },
			schema: {
				heroHeading: fields.text({ label: "Hero Heading" }),
				tagline: fields.text({ label: "Tagline" }),
				bioText: fields.text({
					label: "Bio Text",
					multiline: true
				}),
				primaryCtaLabel: fields.text({ label: "Primary CTA Label" }),
				primaryCtaUrl: fields.text({ label: "Primary CTA URL" }),
				secondaryCtaLabel: fields.text({ label: "Secondary CTA Label" }),
				secondaryCtaUrl: fields.text({ label: "Secondary CTA URL" }),
				heroImage: fields.image({
					label: "Hero Photo",
					directory: "public/images",
					publicPath: "/images/"
				}),
				availableForHire: fields.checkbox({
					label: "Available for Hire",
					defaultValue: false
				}),
				metaDescription: fields.text({
					label: "Meta Description",
					multiline: true
				})
			}
		}),
		about: singleton({
			label: "About",
			path: "src/content/about",
			format: { contentField: "content" },
			schema: {
				metaDescription: fields.text({
					label: "Meta Description",
					multiline: true
				}),
				content: fields.markdoc({ label: "Content" })
			}
		}),
		appearances: singleton({
			label: "Appearances",
			path: "src/content/appearances",
			format: { data: "json" },
			schema: { items: fields.array(fields.object({
				type: fields.select({
					label: "Type",
					options: [
						{
							label: "Talk",
							value: "talk"
						},
						{
							label: "Interview",
							value: "interview"
						},
						{
							label: "Podcast",
							value: "podcast"
						},
						{
							label: "Article",
							value: "article"
						},
						{
							label: "Video",
							value: "video"
						}
					],
					defaultValue: "talk"
				}),
				title: fields.text({
					label: "Title",
					validation: { isRequired: true }
				}),
				outlet: fields.text({ label: "Outlet/Event" }),
				date: fields.date({ label: "Date" }),
				url: fields.url({ label: "URL" }),
				featured: fields.checkbox({
					label: "Featured",
					defaultValue: false
				})
			}), {
				label: "Appearances",
				itemLabel: (props) => props.fields.title.value || "New Appearance"
			}) }
		}),
		projects: singleton({
			label: "Projects",
			path: "src/content/projects",
			format: { data: "json" },
			schema: { items: fields.array(fields.object({
				name: fields.text({
					label: "Name",
					validation: { isRequired: true }
				}),
				description: fields.text({
					label: "Description",
					multiline: true
				}),
				url: fields.url({ label: "URL" }),
				techTags: fields.array(fields.text({ label: "Tag" }), {
					label: "Tech Tags",
					itemLabel: (props) => props.value || "New Tag"
				}),
				image: fields.image({
					label: "Image",
					directory: "public/images/projects",
					publicPath: "/images/projects/"
				}),
				featured: fields.checkbox({
					label: "Featured",
					defaultValue: false
				})
			}), {
				label: "Projects",
				itemLabel: (props) => props.fields.name.value || "New Project"
			}) }
		}),
		community: singleton({
			label: "Community",
			path: "src/content/community",
			format: { data: "json" },
			schema: { items: fields.array(fields.object({
				orgName: fields.text({
					label: "Organization",
					validation: { isRequired: true }
				}),
				role: fields.text({ label: "Role" }),
				description: fields.text({
					label: "Description",
					multiline: true
				}),
				url: fields.url({ label: "URL" }),
				status: fields.select({
					label: "Status",
					options: [{
						label: "Active",
						value: "active"
					}, {
						label: "Past",
						value: "past"
					}],
					defaultValue: "active"
				}),
				featured: fields.checkbox({
					label: "Featured",
					defaultValue: false
				})
			}), {
				label: "Community Roles",
				itemLabel: (props) => props.fields.orgName.value || "New Role"
			}) }
		}),
		experience: singleton({
			label: "Experience",
			path: "src/content/experience",
			format: { data: "json" },
			schema: { items: fields.array(fields.object({
				company: fields.text({
					label: "Company",
					validation: { isRequired: true }
				}),
				role: fields.text({
					label: "Role",
					validation: { isRequired: true }
				}),
				startDate: fields.date({ label: "Start Date" }),
				endDate: fields.date({ label: "End Date" }),
				location: fields.text({ label: "Location" }),
				employmentType: fields.text({ label: "Employment Type" }),
				summary: fields.text({
					label: "Summary",
					multiline: true
				}),
				impact: fields.array(fields.text({ label: "Impact" }), {
					label: "Impact Items",
					itemLabel: (props) => props.value || "New Impact"
				}),
				tech: fields.array(fields.text({ label: "Technology" }), {
					label: "Technologies",
					itemLabel: (props) => props.value || "New Tech"
				}),
				url: fields.url({ label: "URL" }),
				featured: fields.checkbox({
					label: "Featured",
					defaultValue: false
				})
			}), {
				label: "Experience",
				itemLabel: (props) => {
					const company = props.fields.company.value;
					const role = props.fields.role.value;
					return company && role ? `${role} @ ${company}` : "New Position";
				}
			}) }
		}),
		ai: singleton({
			label: "AI",
			path: "src/content/ai",
			format: { contentField: "content" },
			schema: {
				metaDescription: fields.text({
					label: "Meta Description",
					multiline: true
				}),
				content: fields.markdoc({ label: "Content" })
			}
		}),
		now: singleton({
			label: "Now",
			path: "src/content/now",
			format: { contentField: "content" },
			schema: {
				lastUpdated: fields.date({ label: "Last Updated" }),
				content: fields.markdoc({ label: "Content" })
			}
		}),
		uses: singleton({
			label: "Uses",
			path: "src/content/uses",
			format: { data: "json" },
			schema: { categories: fields.array(fields.object({
				name: fields.text({
					label: "Category Name",
					validation: { isRequired: true }
				}),
				items: fields.array(fields.object({
					name: fields.text({
						label: "Name",
						validation: { isRequired: true }
					}),
					description: fields.text({ label: "Description" }),
					url: fields.url({ label: "URL" })
				}), {
					label: "Items",
					itemLabel: (props) => props.fields.name.value || "New Item"
				})
			}), {
				label: "Categories",
				itemLabel: (props) => props.fields.name.value || "New Category"
			}) }
		}),
		footer: singleton({
			label: "Footer",
			path: "src/content/footer",
			format: { data: "json" },
			schema: {
				email: fields.text({ label: "Email" }),
				calUrl: fields.url({ label: "Cal.com URL" }),
				socialLinks: fields.array(fields.object({
					platform: fields.text({
						label: "Platform Name",
						validation: { isRequired: true }
					}),
					url: fields.url({
						label: "URL",
						validation: { isRequired: true }
					}),
					icon: fields.text({
						label: "Icon Identifier",
						description: "Iconify slug. A bare name uses Simple Icons (e.g. \"github\", \"linkedin\"). Use \"prefix:name\" for other sets (e.g. \"mdi:linkedin\", \"tabler:brand-bluesky\"). Browse at icon-sets.iconify.design. Leave blank to show the platform name as text."
					})
				}), {
					label: "Social Links",
					itemLabel: (props) => props.fields.platform.value || "New Link"
				})
			}
		}),
		buttonWall: singleton({
			label: "Button Wall",
			path: "src/content/buttonWall",
			format: { data: "json" },
			schema: { buttons: fields.array(fields.object({
				label: fields.text({
					label: "Label",
					validation: { isRequired: true }
				}),
				image: fields.image({
					label: "Button Image (88x31)",
					directory: "public/images/buttons",
					publicPath: "/images/buttons/"
				}),
				url: fields.url({ label: "URL" }),
				group: fields.select({
					label: "Group",
					options: [{
						label: "Mine",
						value: "mine"
					}, {
						label: "Friends",
						value: "friends"
					}],
					defaultValue: "mine"
				}),
				active: fields.checkbox({
					label: "Active",
					defaultValue: true
				})
			}), {
				label: "Buttons",
				itemLabel: (props) => props.fields.label.value || "New Button"
			}) }
		})
	},
	collections: { posts: collection({
		label: "Blog Posts",
		slugField: "title",
		path: "src/content/posts/*/",
		format: { contentField: "content" },
		schema: {
			title: fields.slug({ name: {
				label: "Title",
				validation: { isRequired: true }
			} }),
			description: fields.text({
				label: "Description",
				multiline: true,
				validation: { isRequired: true }
			}),
			date: fields.date({
				label: "Date",
				validation: { isRequired: true }
			}),
			tags: fields.array(fields.text({ label: "Tag" }), {
				label: "Tags",
				itemLabel: (props) => props.value || "New Tag"
			}),
			draft: fields.checkbox({
				label: "Draft",
				defaultValue: false
			}),
			previewKey: previewKeyField(),
			showAiAssistedMessage: fields.checkbox({
				label: "Show AI-assisted disclosure",
				description: "Show a note linking readers to the AI transparency page.",
				defaultValue: true
			}),
			image: fields.image({
				label: "Cover Image",
				directory: "public/images/posts",
				publicPath: "/images/posts/"
			}),
			content: fields.markdoc({
				label: "Content",
				options: { image: {
					directory: "public/images/posts",
					publicPath: "/images/posts/"
				} }
			})
		}
	}) }
});
// node_modules/.pnpm/@keystatic+astro@6.0.0_@keystatic+core@0.6.9_@keystar+ui@0.10.0_react-aria@3.50.0_react_029607aa2cc17c8449c6f58c15ad51b9/node_modules/@keystatic/astro/internal/keystatic-api.js
var keystatic_api_exports = /* @__PURE__ */ __exportAll({
	ALL: () => ALL,
	all: () => all,
	prerender: () => false
});
var all = makeHandler({ config: keystatic_config_default });
var ALL = all;
// \0virtual:astro:page:node_modules/.pnpm/@keystatic+astro@6.0.0_@keystatic+core@0.6.9_@keystar+ui@0.10.0_react-aria@3.50.0_react_029607aa2cc17c8449c6f58c15ad51b9/node_modules/@keystatic/astro/internal/keystatic-api@_@js
var page = () => keystatic_api_exports;
export { page };
