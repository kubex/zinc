---
meta:
  title: Query Builder
  description: Query builders let users build a list of filter rules from a set of fields and operators.
layout: component
---

```html:preview

<zn-query-builder
  filters="[
      {
        &quot;id&quot;:&quot;title&quot;,
        &quot;name&quot;:&quot;Title&quot;,
        &quot;operators&quot;:[
          &quot;eq&quot;
        ]
      },
      {
        &quot;id&quot;:&quot;active&quot;,
        &quot;name&quot;:&quot;Active&quot;,
        &quot;type&quot;:&quot;boolean&quot;,
        &quot;operators&quot;:[
          &quot;eq&quot;
        ]
      },
      {
        &quot;id&quot;:&quot;author&quot;,
        &quot;name&quot;:&quot;Author&quot;,
        &quot;operators&quot;:[
          &quot;eq&quot;,
          &quot;fuzzy&quot;
        ]
      }
    ]">
</zn-query-builder>
```

## Examples

### Query String

This example will show the produced query string from the selected parameters.

```html:preview

<zn-query-builder
  id="query-string-example"
  filters="[
      {
        &quot;id&quot;:&quot;title&quot;,
        &quot;name&quot;:&quot;Title&quot;,
        &quot;operators&quot;:[
          &quot;eq&quot;
        ]
      },
      {
        &quot;id&quot;:&quot;author&quot;,
        &quot;name&quot;:&quot;Author&quot;,
        &quot;operators&quot;:[
          &quot;eq&quot;,
          &quot;fuzzy&quot;
        ]
      },
      {
        &quot;id&quot;:&quot;genre&quot;,
        &quot;name&quot;:&quot;Genre&quot;,
        &quot;options&quot;:{
          &quot;action&quot;:&quot;Action&quot;,
          &quot;comedy&quot;:&quot;Comedy&quot;,
          &quot;drama&quot;:&quot;Drama&quot;,
          &quot;fantasy&quot;:&quot;Fantasy&quot;,
          &quot;horror&quot;:&quot;Horror&quot;,
          &quot;mystery&quot;:&quot;Mystery&quot;,
          &quot;romance&quot;:&quot;Romance&quot;,
          &quot;thriller&quot;:&quot;Thriller&quot;,
          &quot;sci-fi&quot;:&quot;Science Fiction&quot;
        },
        &quot;maxOptionsVisible&quot;: &quot;3&quot;,
        &quot;operators&quot;:[
          &quot;eq&quot;,
          &quot;in&quot;
        ]
      },
      {
        &quot;id&quot;:&quot;rating&quot;,
        &quot;name&quot;:&quot;Rating&quot;,
        &quot;type&quot;:&quot;number&quot;,
        &quot;operators&quot;:[
          &quot;eq&quot;,
          &quot;gt&quot;,
          &quot;gte&quot;,
          &quot;lt&quot;,
          &quot;lte&quot;
        ]
      },
      {
        &quot;id&quot;:&quot;created&quot;,
        &quot;name&quot;:&quot;Created&quot;,
        &quot;type&quot;:&quot;date&quot;,
        &quot;operators&quot;:[
          &quot;eq&quot;,
          &quot;before&quot;,
          &quot;after&quot;
        ]
      }
    ]">
</zn-query-builder>

<br>

<div style="word-wrap: break-word;"><b>Query String:</b> </span><span class="query-string"></span></div>
```

### Starting Rules

Use `rules` to start with rules already added, in the same `key`, `comparator`, `value` shape the builder submits.
Add `repeatable` to let a filter be used more than once, for example to filter a date between two days.

```html:preview
<zn-query-builder
  repeatable
  filters="[
      {&quot;id&quot;:&quot;email&quot;,&quot;name&quot;:&quot;Email&quot;,&quot;operators&quot;:[&quot;eq&quot;,&quot;starts&quot;]},
      {&quot;id&quot;:&quot;rating&quot;,&quot;name&quot;:&quot;Rating&quot;,&quot;type&quot;:&quot;number&quot;,&quot;operators&quot;:[&quot;gte&quot;,&quot;lte&quot;]}
    ]"
  rules="[
      {&quot;key&quot;:&quot;email&quot;,&quot;comparator&quot;:&quot;starts&quot;,&quot;value&quot;:&quot;sales@&quot;},
      {&quot;key&quot;:&quot;rating&quot;,&quot;comparator&quot;:&quot;gte&quot;,&quot;value&quot;:&quot;3&quot;},
      {&quot;key&quot;:&quot;rating&quot;,&quot;comparator&quot;:&quot;lte&quot;,&quot;value&quot;:&quot;5&quot;}
    ]">
</zn-query-builder>
```

## Types

| Name      |
|-----------|
| `bool`    |
| `boolean` |
| `date`    |
| `number`  |

## Comparators

| Name              | Description                  |
|-------------------|------------------------------|
| `Eq`              | Equals                       |
| `Neq`             | Not Equals                   |
| `Before`          | Was Before                   |
| `After`           | Was After                    |
| `In`              | In                           |
| `MatchPhrasePre`  | Match Phrase Prefix          |
| `NMatchPhrasePre` | Does Not Match Phrase Prefix |
| `MatchPhrase`     | Match Phrase                 |
| `NMatchPhrase`    | Does Not Match Phrase        |
| `Match`           | Match                        |
| `NMatch`          | Does Not Match               |
| `Starts`          | Starts With                  |
| `NStarts`         | Does Not Start With          |
| `Wild`            | Wildcard Match               |
| `NWild`           | Does Not Match Wildcard      |
| `DnContain`       | Does Not Contain             |
| `LikeIn`          | Like Any Of                  |
| `NLikeIn`         | Not Like Any Of              |
| `Fuzzy`           | Fuzzy Match With             |
| `NFuzzy`          | Does Not Match Fuzzy With    |
| `Gte`             | Greater Than or Equals       |
| `Gt`              | Greater Than                 |
| `Lt`              | Less Than                    |
| `Lte`             | Less Than or Equals          |