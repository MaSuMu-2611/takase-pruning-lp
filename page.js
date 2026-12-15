"use strict";

const branches = {
  low: {
    title: "手持ちの剪定ばさみ",
    detail: "手が届く細い枝は、手元で刃を合わせやすい剪定ばさみで。",
    image: "hand-shears.webp",
    target: "#tool-shears",
  },
  high: {
    title: "付属の標準刃",
    detail: "高い位置の細い枝に。ポールを枝の位置に合わせて使います。",
    image: "standard-blade.webp",
    target: "#standard",
  },
  thick: {
    title: "高枝用のこぎり",
    detail: "高い位置の太めの枝には、ポールに取り付けるのこぎりを。",
    image: "pole-saw.webp",
    target: "#tool-saw",
  },
};

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const branchButtons = [...document.querySelectorAll("[data-branch]")];
const branchResult = document.getElementById("branch-result");

for (const button of branchButtons) {
  button.addEventListener("click", () => {
    const detail = branches[button.dataset.branch];
    for (const choice of branchButtons) choice.setAttribute("aria-pressed", String(choice === button));
    branchResult.querySelector("img").src = "assets/" + detail.image;
    branchResult.querySelector("h3").textContent = detail.title;
    branchResult.querySelector("p").textContent = detail.detail;
    branchResult.querySelector("a").href = detail.target;
    if (!motion.matches) branchResult.animate([{ opacity: .65 }, { opacity: 1 }], { duration: 165, easing: "ease-out" });
  });
}

const sets = { 1: 7180, 2: 8480, 3: 9780 };
const setButtons = [...document.querySelectorAll("[data-count]")];
const tools = [...document.querySelectorAll('input[name="tool"]')];
const status = document.getElementById("selection-status");
const review = document.getElementById("review-set");
const dialog = document.getElementById("set-dialog");
const yen = new Intl.NumberFormat("ja-JP");
let count = 1;

function selectedTools() {
  return tools.filter((tool) => tool.checked);
}

function updateSelection() {
  const selected = selectedTools();
  const remaining = count - selected.length;
  for (const tool of tools) tool.disabled = !tool.checked && remaining === 0;
  review.disabled = remaining !== 0;
  status.textContent = remaining === 0
    ? count + "点セット。内容を確認できます。"
    : count + "点セット。道具をあと" + remaining + "点選んでください。";
}

for (const button of setButtons) {
  button.addEventListener("click", () => {
    count = Number(button.dataset.count);
    for (const choice of setButtons) choice.setAttribute("aria-pressed", String(choice === button));
    for (const extra of selectedTools().slice(count)) extra.checked = false;
    updateSelection();
  });
}

for (const tool of tools) tool.addEventListener("change", updateSelection);

review.addEventListener("click", () => {
  const selected = selectedTools();
  if (selected.length !== count) return;
  document.getElementById("dialog-count").textContent = count;
  document.getElementById("dialog-price").textContent = yen.format(sets[count]) + "円";
  const items = selected.map((tool) => {
    const item = document.createElement("li");
    item.textContent = tool.value;
    return item;
  });
  document.getElementById("dialog-list").replaceChildren(...items);
  if (!dialog.open) dialog.showModal();
});

updateSelection();

if ("IntersectionObserver" in window) {
  const sections = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!motion.matches) {
        entry.target.animate(
          [{ opacity: .75, transform: "translateY(7px)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 340, easing: "ease-out" },
        );
      }
    }
  }, { threshold: .12 });
  for (const section of document.querySelectorAll("[data-reveal]")) sections.observe(section);
}
