/* ==========================================================================
   諺居包租代管｜共用互動腳本（導覽選單、常見問題收合、諮詢評估表單）
   ========================================================================== */
(function () {
  "use strict";

  const CFG = Object.assign(
    {
      webhookUrl: "",
      backupFormSubmitEmail: "yangu8058989@gmail.com",
      lineId: "@yangu",
      lineAddUrl: "https://line.me/R/ti/p/@yangu",
      lineOaMessageBase: "https://line.me/R/oaMessage/@yangu/?",
      phone: "03-8058989",
      phoneHref: "tel:038058989"
    },
    window.YANGU_CONFIG || {}
  );

  const SVG_MENU =
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg><span>選單</span>';
  const SVG_CLOSE =
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><span>關閉</span>';
  const SVG_PLUS =
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
  const SVG_MINUS =
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/></svg>';

  // 1. 手機導覽選單開關
  function initMobileNav() {
    const toggle = document.getElementById("navToggle");
    const menu = document.getElementById("navMobile");
    if (!toggle || !menu) return;
    toggle.addEventListener("click", function () {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.innerHTML = open ? SVG_CLOSE : SVG_MENU;
    });
  }

  // 2. 常見問題展開收合
  function initAccordions() {
    const items = document.querySelectorAll(".faq-item");
    items.forEach(function (item) {
      const btn = item.querySelector(".faq-btn");
      const icon = item.querySelector(".faq-icon");
      if (!btn) return;
      btn.addEventListener("click", function () {
        const isOpen = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
        if (icon) icon.innerHTML = isOpen ? SVG_MINUS : SVG_PLUS;
      });
    });
  }

  // 3. 諮詢評估表單（選項切換 + 驗證 + 送出與確認畫面）
  function initLeadFunnels() {
    const forms = document.querySelectorAll(".js-yangu-lead-form");
    forms.forEach(function (form) {
      form.querySelectorAll(".js-choice-group").forEach(function (group) {
        const targetName = group.getAttribute("data-target");
        const hiddenInput = form.querySelector('input[name="' + targetName + '"]');
        const buttons = group.querySelectorAll("button[data-value]");
        buttons.forEach(function (btn) {
          btn.addEventListener("click", function () {
            buttons.forEach(function (b) {
              b.classList.remove("active");
              b.setAttribute("aria-pressed", "false");
            });
            btn.classList.add("active");
            btn.setAttribute("aria-pressed", "true");
            if (hiddenInput) {
              hiddenInput.value = btn.getAttribute("data-value");
            }
          });
        });
      });

      form.addEventListener("submit", function (e) {
        e.preventDefault();

        const errorBox = form.querySelector(".js-form-error");
        const honeypot = form.querySelector('input[name="website_url"]');
        if (honeypot && honeypot.value.trim() !== "") {
          return;
        }

        const name = (form.querySelector('input[name="fullName"]').value || "").trim();
        const phone = (form.querySelector('input[name="phone"]').value || "").trim();
        const area = (form.querySelector('input[name="area"]').value || "").trim();
        const address = (form.querySelector('input[name="address"]').value || "").trim();
        const propertyType = (form.querySelector('input[name="propertyType"]').value || "").trim();
        const plan = (form.querySelector('input[name="plan"]').value || "請專人建議").trim();
        const contactTime = (form.querySelector('input[name="contactTime"]').value || "皆可").trim();

        const errors = [];
        if (!name) errors.push("請填寫「您的全名」");
        if (!phone || phone.replace(/[^\d]/g, "").length < 7) {
          errors.push("請填寫正確的「聯絡電話」");
        }
        if (!area) errors.push("請選擇房屋位置（花蓮市或吉安鄉）");
        if (!address) errors.push("請填寫「路段或大約地址」");
        if (!propertyType) errors.push("請選擇案件類型（獨立門牌的套房、華廈大樓案件或透天別墅案件）");

        if (errors.length > 0) {
          if (errorBox) {
            errorBox.textContent = "提醒您：" + errors.join("、") + "。";
            errorBox.classList.add("is-visible");
            errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          return;
        }

        if (errorBox) {
          errorBox.classList.remove("is-visible");
          errorBox.textContent = "";
        }

        const payload = {
          submittedAt: new Date().toISOString(),
          pageTitle: document.title,
          pageUrl: window.location.href,
          fullName: name,
          phone: phone,
          area: area,
          address: address,
          propertyType: propertyType,
          plan: plan,
          contactTime: contactTime
        };

        if (CFG.webhookUrl && CFG.webhookUrl.trim() !== "") {
          try {
            fetch(CFG.webhookUrl, {
              method: "POST",
              mode: "no-cors",
              headers: { "Content-Type": "text/plain;charset=utf-8" },
              body: JSON.stringify(payload)
            }).catch(function () {});
          } catch (err) {}
        } else if (CFG.backupFormSubmitEmail) {
          if (window.location.protocol === "https:") {
            try {
              fetch("https://formsubmit.co/ajax/" + encodeURIComponent(CFG.backupFormSubmitEmail), {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Accept: "application/json"
                },
                body: JSON.stringify({
                  _subject: "【諺居官網新屋主評估申請】" + area + " " + propertyType + " - " + name,
                  您的全名: name,
                  聯絡電話: phone,
                  房屋位置: area + " " + address,
                  房型需求: propertyType,
                  想了解方案: plan,
                  方便聯絡時段: contactTime,
                  來源頁面: window.location.href
                })
              }).catch(function () {});
            } catch (err) {}
          }
        }

        const lineMsg =
          "您好，我想免費評估諺居包租代管方案：\n" +
          "姓名：" + name + "\n" +
          "電話：" + phone + "\n" +
          "位置：" + area + " " + address + "\n" +
          "房型：" + propertyType + "\n" +
          "方案：" + plan + "\n" +
          "方便聯絡時段：" + contactTime;
        const lineHref = CFG.lineOaMessageBase + encodeURIComponent(lineMsg);

        const card = form.closest(".funnel-form-card");
        const successBox = card ? card.querySelector(".js-funnel-success") : null;
        if (successBox) {
          const setVal = function (sel, val) {
            const el = successBox.querySelector(sel);
            if (el) el.textContent = val;
          };
          setVal(".js-sum-name", name);
          setVal(".js-sum-phone", phone);
          setVal(".js-sum-location", area + "・" + address);
          setVal(".js-sum-type", propertyType);
          setVal(".js-sum-plan", plan);
          setVal(".js-sum-time", contactTime);

          const lineBtn = successBox.querySelector(".js-success-line");
          if (lineBtn) lineBtn.setAttribute("href", lineHref);

          form.style.display = "none";
          const formHead = card.querySelector(".funnel-form-head");
          if (formHead) formHead.style.display = "none";

          successBox.classList.add("is-visible");
          successBox.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMobileNav();
    initAccordions();
    initLeadFunnels();
  });
})();
