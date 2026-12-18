/* No server, no data persistence, no SMS. All enquiry details remain in the page
   until the visitor chooses to open the external messaging app. */
"use strict";
(() => {
  const form = document.querySelector("#project-form");
  if (!form) return;
  const steps = [...form.querySelectorAll(".form-step")];
  const stepList = [...document.querySelectorAll("#step-list li")];
  const back = document.querySelector("#back"),
    next = document.querySelector("#next");
  const progress = document.querySelector(".progress");
  const status = document.querySelector("#form-status"),
    stepError = document.querySelector("#step-error");
  const nameError = document.querySelector("#name-error"),
    phoneError = document.querySelector("#phone-error");
  const country = form.elements.country,
    phone = form.elements.phone;
  const industry = form.elements.industry,
    otherBox = document.querySelector("#other-field");
  const other = form.elements.otherIndustry,
    consent = form.elements.consent;
  const sendOptions = document.querySelector("#send-options");
  const wa = document.querySelector("#send-whatsapp"),
    mail = document.querySelector("#send-email");
  const library = window.libphonenumber;
  let step = 0,
    normalizedPhone = "",
    preparedMessage = "",
    prepared = false,
    chooser,
    chooserButton,
    countrySearch;
  const countries = [];
  function optionText(select) {
    return select.selectedOptions[0]?.textContent || "";
  }
  function flag(code) {
    return code.replace(/./g, (x) =>
      String.fromCodePoint(127397 + x.charCodeAt(0)),
    );
  }
  const names =
    typeof Intl.DisplayNames === "function"
      ? new Intl.DisplayNames(["en"], { type: "region" })
      : null;
  if (library) {
    for (const iso of library.getCountries()) {
      const name = names?.of(iso) || iso;
      countries.push({
        iso,
        name,
        dial: "+" + library.getCountryCallingCode(iso),
        flag: flag(iso),
      });
    }
    countries.sort((a, b) => a.name.localeCompare(b.name));
    country.replaceChildren(
      ...countries.map((c) => new Option(c.name + " (" + c.dial + ")", c.iso)),
    );
    country.value = "IN";
    if (
      typeof HTMLDialogElement !== "undefined" &&
      typeof HTMLDialogElement.prototype.showModal === "function"
    ) {
      chooserButton = document.createElement("button");
      chooserButton.type = "button";
      chooserButton.className = "country-trigger";
      chooserButton.setAttribute("aria-haspopup", "dialog");
      country.hidden = true;
      country.after(chooserButton);
      chooser = document.createElement("dialog");
      chooser.className = "country-dialog";
      chooser.setAttribute("aria-labelledby", "country-dialog-title");
      chooser.innerHTML =
        '<div class="country-dialog-head"><h2 id="country-dialog-title">Choose your country</h2><button type="button" class="close-country" aria-label="Close country selector">×</button></div><label for="country-search">Search countries or calling codes</label><input type="search" id="country-search" placeholder="e.g. India or +91"><p id="country-count" role="status"></p><div class="country-list"></div>';
      document.body.append(chooser);
      countrySearch = chooser.querySelector("#country-search");
      const list = chooser.querySelector(".country-list"),
        countryCount = chooser.querySelector("#country-count");
      function renderCountries() {
        const q = countrySearch.value.trim().toLowerCase();
        const results = countries.filter(
          (c) =>
            !q ||
            (c.name + " " + c.dial + " " + c.iso).toLowerCase().includes(q),
        );
        list.replaceChildren(
          ...results.map((c) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = c.name + "  " + c.dial + " (" + c.iso + ")";
            if (c.iso === country.value) b.setAttribute("aria-current", "true");
            b.addEventListener("click", () => {
              country.value = c.iso;
              country.dispatchEvent(new Event("change", { bubbles: true }));
              updateCountryButton();
              chooser.close();
            });
            return b;
          }),
        );
        countryCount.textContent = results.length
          ? results.length + " countries and territories"
          : "No matching countries";
      }
      chooserButton.addEventListener("click", () => {
        countrySearch.value = "";
        renderCountries();
        chooser.showModal();
        countrySearch.focus();
      });
      chooser
        .querySelector(".close-country")
        .addEventListener("click", () => chooser.close());
      chooser.addEventListener("close", () => chooserButton.focus());
      chooser.addEventListener("click", (e) => {
        if (e.target === chooser) {
          const b = chooser.getBoundingClientRect();
          if (
            e.clientX < b.left ||
            e.clientX > b.right ||
            e.clientY < b.top ||
            e.clientY > b.bottom
          )
            chooser.close();
        }
      });
      countrySearch.addEventListener("input", renderCountries);
      updateCountryButton();
    }
  } else {
    document.querySelector("#phone-help").textContent =
      "The phone validation library could not load. Please reload or contact us directly through WhatsApp or email.";
  }
  function updateCountryButton() {
    const c = countries.find((x) => x.iso === country.value);
    if (!c || !chooserButton) return;
    chooserButton.textContent = c.iso + " " + c.dial;
    chooserButton.setAttribute(
      "aria-label",
      c.iso + " " + c.dial + " — " + c.name + ". Change country calling code",
    );
  }
  function showOther() {
    const shown = industry.value === "other";
    otherBox.hidden = !shown;
    other.disabled = !shown;
    other.required = shown;
    if (!shown) other.removeAttribute("aria-invalid");
  }
  industry.addEventListener("change", showOther);
  const parameters = new URLSearchParams(location.search);
  for (const key of ["industry", "type"]) {
    const el = form.elements[key],
      value = parameters.get(key);
    if (value && [...el.options].some((o) => o.value === value))
      el.value = value;
  }
  showOther();
  function invalidate() {
    prepared = false;
    preparedMessage = "";
    sendOptions.hidden = true;
    wa.removeAttribute("href");
    mail.removeAttribute("href");
    if (step === 4) next.hidden = false;
    status.textContent = "";
  }
  function clearErrors() {
    stepError.textContent = "";
    nameError.textContent = "";
    phoneError.textContent = "";
    form
      .querySelectorAll("[aria-invalid]")
      .forEach((e) => e.removeAttribute("aria-invalid"));
  }
  function error(el, message, target = stepError, focus = true) {
    target.textContent = message;
    if (el) {
      el.setAttribute("aria-invalid", "true");
      if (focus) el.focus();
    }
    return false;
  }
  function validate(i, focus = true) {
    clearErrors();
    if (i === 0) {
      const fields = ["firstName", "secondName", "lastName"].map(
        (n) => form.elements[n],
      );
      if (!fields.some((el) => el.value.trim()))
        return error(
          fields[0],
          "Enter at least one part of your name.",
          nameError,
          focus,
        );
      const email = form.elements.email;
      if (email.value.trim() && !email.validity.valid)
        return error(
          email,
          "Enter a valid email address or leave it blank.",
          stepError,
          focus,
        );
      if (!library)
        return error(
          phone,
          "Phone validation is unavailable. Reload the page or contact us directly.",
          phoneError,
          focus,
        );
      const raw = phone.value.trim();
      if (!raw || !/^[+\d\s().-]+$/.test(raw))
        return error(
          phone,
          "Enter a phone number using digits and normal phone separators.",
          phoneError,
          focus,
        );
      try {
        const parsed = library.parsePhoneNumberFromString(raw, country.value);
        const expected = library.getCountryCallingCode(country.value);
        if (
          !parsed ||
          !parsed.isValid() ||
          parsed.countryCallingCode !== expected ||
          (parsed.country && parsed.country !== country.value)
        )
          return error(
            phone,
            "Enter a valid number for the selected country.",
            phoneError,
            focus,
          );
        normalizedPhone = parsed.number;
      } catch {
        return error(
          phone,
          "Enter a valid number for the selected country.",
          phoneError,
          focus,
        );
      }
    }
    if (i === 1) {
      if (!industry.value)
        return error(
          industry,
          "Select your business industry.",
          stepError,
          focus,
        );
      if (industry.value === "other" && !other.value.trim())
        return error(other, "Enter your business type.", stepError, focus);
      const website = form.elements.website;
      if (website.value.trim()) {
        try {
          const url = new URL(website.value.trim());
          if (
            !["http:", "https:"].includes(url.protocol) ||
            !url.hostname.includes(".")
          )
            throw new Error();
        } catch {
          return error(
            website,
            "Enter a full website URL starting with https:// or leave it blank.",
            stepError,
            focus,
          );
        }
      }
    }
    if (i === 2 && !form.elements.type.value)
      return error(
        form.elements.type,
        "Select a service or choose Not sure yet.",
        stepError,
        focus,
      );
    if (i === 3 && !form.elements.timeline.value)
      return error(
        form.elements.timeline,
        "Select your preferred timeline.",
        stepError,
        focus,
      );
    if (i === 4 && !consent.checked)
      return error(
        consent,
        "Please confirm the acknowledgement before preparing your enquiry.",
        stepError,
        focus,
      );
    return true;
  }
  const val = (n) => form.elements[n].value.trim();
  function enquiryData() {
    const c = countries.find((x) => x.iso === country.value);
    return [
      [
        "Your information",
        [
          [
            "Name",
            [val("firstName"), val("secondName"), val("lastName")]
              .filter(Boolean)
              .join(" "),
          ],
          ["Contact", normalizedPhone],
          ["Country", c?.name || country.value],
          ["Email", val("email")],
        ],
      ],
      [
        "Your business",
        [
          ["Company / brand", val("company")],
          [
            "Industry",
            industry.value === "other"
              ? other.value.trim()
              : optionText(industry),
          ],
          ["Existing website", val("website")],
        ],
      ],
      [
        "Project details",
        [
          ["Service", optionText(form.elements.type)],
          ["Project description", val("description")],
        ],
      ],
      [
        "Budget & timeline",
        [
          ["Budget", val("budget")],
          ["Timeline", val("timeline")],
        ],
      ],
    ];
  }
  function renderReview() {
    const wrap = document.querySelector("#review-details");
    wrap.replaceChildren(
      ...enquiryData().map(([title, rows], i) => {
        const group = document.createElement("section");
        group.className = "review-group";
        const head = document.createElement("div");
        head.className = "review-title";
        const h = document.createElement("h3");
        h.textContent = title;
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "text-link";
        edit.textContent = "Edit";
        edit.setAttribute("aria-label", "Edit " + title);
        edit.addEventListener("click", () => showStep(i));
        head.append(h, edit);
        const dl = document.createElement("dl");
        rows.forEach(([label, value]) => {
          const dt = document.createElement("dt"),
            dd = document.createElement("dd");
          dt.textContent = label;
          dd.textContent = value || "Not provided";
          dl.append(dt, dd);
        });
        group.append(head, dl);
        return group;
      }),
    );
  }
  function showStep(i, focus = true) {
    step = Math.max(0, Math.min(steps.length - 1, i));
    clearErrors();
    invalidate();
    steps.forEach((s, j) => (s.hidden = j !== step));
    stepList.forEach((el, j) => {
      el.classList.toggle("is-complete", j < step);
      if (j === step) el.setAttribute("aria-current", "step");
      else el.removeAttribute("aria-current");
    });
    const n = step + 1;
    document.querySelector("#step-counter").textContent = "Step " + n + " of 5";
    document.querySelector("#step-percent").textContent = n * 20 + "%";
    progress.setAttribute("aria-valuenow", n);
    progress.querySelector("span").style.width = n * 20 + "%";
    back.hidden = step === 0;
    next.hidden = false;
    next.innerHTML =
      (step === 4 ? "Prepare enquiry" : "Continue") +
      ' <span class="arrow" aria-hidden="true">↗</span>';
    if (step === 4) renderReview();
    if (focus) {
      steps[step].querySelector("legend").focus({ preventScroll: true });
      document
        .querySelector(".project-panel")
        .scrollIntoView({ block: "start", behavior: "instant" });
    }
  }
  function prepare() {
    const lines = [
      "Hello VelorienVibe,",
      "I would like to enquire about a website project.",
      "",
    ];
    enquiryData().forEach(([title, rows]) => {
      lines.push(title.toUpperCase());
      rows.forEach(([label, value]) => {
        if (value) lines.push(label + ": " + value);
      });
      lines.push("");
    });
    lines.push(
      "Please contact me about scope, pricing and the next steps.",
      "Thank you.",
    );
    preparedMessage = lines.join("\n");
    wa.href =
      "https://wa.me/919398159190?text=" + encodeURIComponent(preparedMessage);
    mail.href =
      "mailto:velorienvibe@gmail.com?subject=" +
      encodeURIComponent("New website project enquiry") +
      "&body=" +
      encodeURIComponent(preparedMessage);
    prepared = true;
    sendOptions.hidden = false;
    next.hidden = true;
    status.textContent =
      "Your message is ready. Choose WhatsApp or email, then press Send in the app.";
    wa.focus({ preventScroll: true });
    sendOptions.scrollIntoView({ block: "nearest", behavior: "instant" });
  }
  // Enter navigates between visible single-line fields rather than triggering
  // implicit submission. Selects retain their native keyboard controls and
  // textareas retain Enter for new lines.
  const enterOrder = {
    0: ["firstName", "secondName", "lastName", "email", "phone"],
    1: ["company", "industry", "otherIndustry", "website"],
  };
  form.addEventListener("keydown", (e) => {
    if (
      e.key !== "Enter" || e.isComposing || e.defaultPrevented ||
      e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
      !(e.target instanceof HTMLInputElement) ||
      !["text", "email", "tel", "url", "search"].includes(e.target.type)
    ) return;
    const order = enterOrder[step];
    if (!order || !order.includes(e.target.name)) return;
    e.preventDefault();
    const fields = order.map((name) => form.elements[name]).filter(
      (el) => el && !el.disabled && el.getClientRects().length > 0,
    );
    const following = fields[fields.indexOf(e.target) + 1];
    if (following) {
      following.focus();
    } else if (typeof form.requestSubmit === "function") {
      // The final single-line field advances only after normal step validation.
      form.requestSubmit(next);
    } else {
      next.click();
    }
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate(step)) return;
    if (step < 4) showStep(step + 1);
    else {
      // Validate every prior step again, including any edits, before sharing.
      for (let i = 0; i < 4; i++)
        if (!validate(i, false)) {
          showStep(i);
          validate(i);
          return;
        }
      if (!validate(4)) return;
      prepare();
    }
  });
  back.addEventListener("click", () => showStep(step - 1));
  form.addEventListener("input", (e) => {
    e.target.removeAttribute("aria-invalid");
    stepError.textContent = "";
    if (["firstName", "secondName", "lastName"].includes(e.target.name))
      nameError.textContent = "";
    if (e.target === phone) phoneError.textContent = "";
    if (prepared) invalidate();
  });
  form.addEventListener("change", (e) => {
    if (e.target === country) {
      phoneError.textContent = "";
      phone.removeAttribute("aria-invalid");
    }
    if (prepared) invalidate();
  });
  [wa, mail].forEach((a) =>
    a.addEventListener("click", (e) => {
      if (!prepared || !consent.checked) {
        e.preventDefault();
        invalidate();
        validate(4);
        return;
      }
      status.textContent =
        "Your message has been prepared in the selected app. Press Send there to complete the enquiry.";
    }),
  );
  document
    .querySelector("#copy-enquiry")
    .addEventListener("click", async () => {
      if (!prepared || !consent.checked) return;
      try {
        await navigator.clipboard.writeText(preparedMessage);
        status.textContent =
          "Enquiry copied. You can paste it into WhatsApp or email.";
      } catch {
        status.textContent =
          "Copy unavailable in this browser. Please use WhatsApp or email.";
      }
    });
  showStep(0, false);
})();
