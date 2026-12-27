// CV layout. Content comes from cv.yaml (see cv.typ); nothing here is personal data.
#let ink = rgb("#15191e")
#let muted = rgb("#5a6572")
#let accent = rgb("#0b5d6b")
#let hairline = rgb("#d5dae0")
#let gutter = 32mm
#let gap = 4mm

#let months = ("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")

// "2020" -> 2020, "2020-01" -> Jan 2020, "2020-01-05" -> 5 Jan 2020
#let fmt-date(value) = {
  let parts = str(value).split("-")
  let year = parts.at(0)
  if parts.len() == 1 { return year }
  let month = months.at(int(parts.at(1)) - 1)
  if parts.len() == 2 { return month + " " + year }
  str(int(parts.at(2))) + " " + month + " " + year
}

#let fmt-period(item) = {
  if "date" in item { return fmt-date(item.date) }
  if item.at("start", default: none) == none { return "" }
  let end = item.at("end", default: none)
  fmt-date(item.start) + " – " + if end == none { "Present" } else { fmt-date(end) }
}

// One row of the CV: a narrow left column (dates or a label) and the content.
#let row(left, body, breakable: false, below: 11pt) = block(
  width: 100%, breakable: breakable, above: 0pt, below: below,
  grid(
    columns: (gutter, 1fr),
    column-gutter: gap,
    text(size: 8.8pt, fill: muted, left),
    body,
  ),
)

#let section(title, body) = {
  block(width: 100%, above: 15pt, below: 9pt, sticky: true)[
    #heading(level: 1, title)
    #v(-5pt)
    #line(length: 100%, stroke: 0.5pt + hairline)
  ]
  body
}

#let entry(item, title: "", subtitle: none, body: none) = row(
  pad(top: 1.2pt, fmt-period(item)),
  {
    grid(
      columns: (1fr, auto),
      column-gutter: 10pt,
      row-gutter: 4.5pt,
      align: (left, right),
      text(size: 10.8pt, weight: "semibold", title),
      text(size: 8.8pt, fill: muted, item.at("location", default: "")),
      ..if subtitle != none { (grid.cell(colspan: 2, text(weight: "medium", fill: accent, subtitle)),) },
    )
    if body != none {
      v(5pt, weak: true)
      body
    }
  },
)

#let bullets(items) = list(..items.map(item => [#item]))

#let header(basics) = {
  let name = basics.first_name + " " + basics.last_name
  let primary = ()
  let contact = ()
  if "location" in basics { primary.push([#basics.location]) }
  if "nationality" in basics { primary.push([#basics.nationality]) }
  if "permit" in basics { primary.push([#basics.permit]) }
  if "email" in basics { contact.push(link("mailto:" + basics.email, basics.email)) }
  if "phone" in basics { contact.push(link("tel:" + basics.phone.replace(" ", ""), basics.phone)) }
  let links = contact + basics.at("links", default: ()).map(item => link(item.url, item.at("text", default: item.label)))
  let dot = [#h(5pt)·#h(5pt)]
  let details = {
    title(name)
    text(size: 11.5pt, weight: "medium", fill: accent, basics.headline)
    v(9pt, weak: true)
    set text(size: 9.2pt, fill: muted)
    set par(leading: 0.62em, justify: false)
    (primary.join(dot), links.join(dot)).filter(line => line != none).join(linebreak())
  }
  let photo = basics.at("photo", default: none)
  if photo == none {
    details
  } else {
    grid(
      columns: (1fr, auto),
      column-gutter: 8mm,
      align: horizon,
      details,
      box(width: 25mm, height: 25mm, radius: 3mm, clip: true,
        image(photo, width: 25mm, height: 25mm, fit: "cover", alt: "Portrait of " + name)),
    )
  }
  v(3pt)
}

#let cv(data) = {
  let basics = data.basics
  let name = basics.first_name + " " + basics.last_name

  set document(title: name + " — CV", author: name, keywords: (basics.headline,))
  set text(font: "Inter", size: 10pt, fill: ink, lang: data.at("lang", default: "en"))
  set par(leading: 0.58em, spacing: 0.7em)
  set page(
    paper: "a4",
    margin: (x: 16mm, top: 14mm, bottom: 17mm),
    footer-descent: 6mm,
    footer: context {
      set text(size: 7.3pt, fill: muted)
      grid(
        columns: (1fr, 1fr),
        align: (left, right),
        [#name · CV · #datetime.today().display("[month repr:long] [year]")],
        [#counter(page).display("1 / 1", both: true)],
      )
    },
  )
  show title: set text(size: 25pt, weight: "bold", tracking: -0.4pt)
  show title: set block(above: 0pt, below: 7pt)
  show heading.where(level: 1): it => text(
    size: 8pt, weight: "semibold", fill: accent, tracking: 0.9pt, upper(it.body),
  )
  show link: set text(fill: ink)
  set list(indent: 0pt, body-indent: 5pt, spacing: 5pt, marker: text(fill: accent, sym.bullet))

  header(basics)

  if "summary" in data {
    section("Profile", pad(right: 12mm, par(leading: 0.68em, data.summary.trim())))
  }

  if data.at("skills", default: ()).len() + data.at("languages", default: ()).len() > 0 {
    section("Skills", block(breakable: false, {
      for group in data.at("skills", default: ()) {
        row(below: 6pt, pad(top: 0.6pt, group.group), {
          group.items.join(" · ")
          if "note" in group { text(fill: muted, [ (#group.note)]) }
        })
      }
      if data.at("languages", default: ()).len() > 0 {
        row(below: 6pt, pad(top: 0.6pt, "Languages"), data.languages.map(language => {
          language.name
          if "level" in language { text(fill: muted, [ (#language.level)]) }
        }).join(" · "))
      }
    }))
  }

  if data.at("experience", default: ()).len() > 0 {
    section("Experience", for job in data.experience {
      let has-highlights = job.at("highlights", default: ()).len() > 0
      let compact = job.at("compact", default: false)
      let name = if compact [#job.company #text(weight: "medium", fill: accent)[· #job.title]] else { job.company }
      entry(job, title: name, subtitle: if compact { none } else { job.title }, body: {
        if "summary" in job { par(job.summary.trim()) }
        if has-highlights { bullets(job.highlights) }
        if "stack" in job { text(size: 9pt, fill: muted, job.stack.join(" · ")) }
      })
    })
  }

  if data.at("education", default: ()).len() > 0 {
    section("Education", for item in data.education {
      entry(item, title: item.school, subtitle: item.at("degree", default: none),
        body: if "notes" in item { par(item.notes.trim()) })
    })
  }

  if data.at("certifications", default: ()).len() > 0 {
    section("Certifications", for item in data.certifications {
      row(below: 6pt, pad(top: 0.6pt, fmt-period(item)), {
        item.name
        if "issuer" in item { text(fill: muted, [ (#item.issuer)]) }
      })
    })
  }

  if data.at("projects", default: ()).len() > 0 {
    section("Projects", for project in data.projects {
      entry(
        project,
        title: if "url" in project { link(project.url, project.name) } else { project.name },
        subtitle: project.at("role", default: none),
        body: if "description" in project { par(project.description.trim()) },
      )
    })
  }

  if "volunteering_summary" in data {
    section("Volunteering", par(data.volunteering_summary.trim()))
  } else if data.at("volunteering", default: ()).len() > 0 {
    section("Volunteering", for item in data.volunteering {
      entry(item, title: item.organization, subtitle: item.at("role", default: none),
        body: if "description" in item { par(item.description.trim()) })
    })
  }
}
