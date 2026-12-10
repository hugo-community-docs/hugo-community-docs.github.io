# Basic Configuration

Hugo's configuration file has hundreds of options you can set. This article highlights the settings in `hugo.yaml` most worth paying attention to, so you don't get lost in the sheer number of options.

## [baseURL](https://gohugo.io/configuration/all/#baseurl)

The site's production URL, which needs a trailing slash:

```yaml
baseURL: 'https://example.com/'
```

## [locale](https://gohugo.io/configuration/all/#locale)

The site's language code, which affects output like the RSS feed and the HTML `lang` attribute:

```yaml
locale: 'en-US'
```

> [!INFO]
> Hugo's docs reference RFC 5646 extensively, which seems to imply you need to follow its casing rules strictly. But internally, Hugo actually **forces every language string to lowercase**, with one exception: `locale`, which is used purely for template rendering and never touched by Hugo's internal processing. This means:
>
> 1. Only `locale` should follow the `language-REGION` format (e.g. `en-US`), with the language subtag in lowercase and the region subtag in uppercase.
> 2. Everything else stays lowercase for consistency, always. You never need to worry about casing beyond that.

## [title](https://gohugo.io/configuration/all/#title)

The site title, used by most themes in the header and the browser tab title:

```yaml
title: 'My Site'
```

## [theme](https://gohugo.io/configuration/all/#theme)

Specifies which theme to use, matched by theme name (for the git submodule approach):

```yaml
theme: ['ananke']
```

The theme lives in the `themes/ananke` directory.

The Hugo Modules approach doesn't use `themes` and is installed as a module instead:

```yaml
module:
  imports:
    - path: github.com/gohugo-ananke/ananke
```

## [taxonomies](https://gohugo.io/configuration/taxonomies/)

Custom taxonomies. This setting determines whether Hugo processes tags at all. Whether tags are actually rendered is up to the theme:

```yaml
taxonomies:
  tag: tags
  category: categories
```

## [pagination](https://gohugo.io/configuration/pagination/)

Settings for paginated lists:

```yaml
pagination:
  pagerSize: 10  # Number of posts per page
  path: p        # Pagination path 
```

## [menu](https://gohugo.io/configuration/menus/)

The site's navigation menu.

```yaml
menus:
  main:
    - name: Home
      pageRef: /
      weight: 10
    - name: Posts
      pageRef: /posts
      weight: 20
```

- `name` is the displayed label.
- `pageRef` refers to a [logical path](../concept/content-management.md#logical-path).
- Lower `weight` numbers sort earlier.
- If a target directory doesn't render, try adding an `identifier` field to resolve it.
- `menu` settings can be placed under the `languages` block to support localization, for example:

  ```yaml {title=hugo.yaml}
  languages:
    en-us:
      label: English
      locale: en-US
      weight: 1
      menus:
        main:
          - name: Home
            pageRef: /
            weight: 10
          - name: Posts
            pageRef: /posts
            weight: 20
    fr-fr:
      label: Français
      locale: fr-FR
      weight: 2
      menus:
        main:
          - name: Accueil
            pageRef: /
            weight: 10
          - name: Articles
            pageRef: /posts
            weight: 20
  ```

  For more settings that support localization, see the [languages documentation](https://gohugo.io/configuration/languages/#localized-settings).

## params

The block for theme-specific settings. Its contents are entirely up to the theme, so consult your theme's documentation:

```yaml
params:
  showToc: true
```

Like `menus`, `params` can be moved under `languages.params` to support localization. For more settings that support localization, see the [languages documentation](https://gohugo.io/configuration/languages/#localized-settings).

## [markup](https://gohugo.io/configuration/markup/)

### markup.goldmark

[Goldmark](https://github.com/yuin/goldmark) is what converts Markdown to HTML internally in Hugo. This setting controls the fine grained conversion rules.

### [renderer unsafe](https://gohugo.io/configuration/markup/#rendererunsafe)

Whether raw HTML inside Markdown content is allowed to render. Defaults to `false`:

```yaml
markup:
  goldmark:
    renderer:
      unsafe: true
```

When this isn't enabled, HTML tags in your content are stripped out.

### [extensions typographer](https://gohugo.io/configuration/markup/#typographer)

Controls how characters like `...`, `"`, and `'` are rendered. By default they're converted to curly variants.

```yaml
markup:
  goldmark:
    extensions:
      typographer:
        apostrophe: "&rsquo;"
        disable: false
        ellipsis: "&hellip;"
        emDash: "&mdash;"
        enDash: "&ndash;"
        leftAngleQuote: "&laquo;"
        leftDoubleQuote: "&ldquo;"
        leftSingleQuote: "&lsquo;"
        rightAngleQuote: "&raquo;"
        rightDoubleQuote: "&rdquo;"
        rightSingleQuote: "&rsquo;"
```

## Permalinks

Link management is important enough to warrant its own page. See [URL Management](url-management.md).

## Splitting Configuration Files

If your configuration file becomes too large or complex, you can use a [configuration directory](https://gohugo.io/configuration/introduction/#configuration-directory) to split different keys into separate files.

## archetypes

`archetypes` isn't a setting inside `hugo.yaml`. It's a directory in your project.

It controls the default content of Markdown files created by `hugo new content`. hugo-community-docs recommends removing `draft: true` from it first, so you don't waste time debugging a page that simply didn't build because you forgot the `-D` flag.


## Ancestors of This Page (Auto Generated)

- https://hugo-community-docs.github.io/preview/update/docs/guide/index.md
- https://hugo-community-docs.github.io/preview/update/docs/index.md