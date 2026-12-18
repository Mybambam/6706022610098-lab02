// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import {
  addItem,
  borrowItem,
  listAvailable,
  removeItem,
  returnItem,
} from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
// querySelector อาจได้ null และได้ type กว้าง ๆ เป็น Element
// จึงเช็คด้วย instanceof ก่อนใช้ (ห้ามใช้ ! หรือ as)
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const addForm = document.querySelector("#add-form");
const newName = document.querySelector("#new-name");
if (!(list instanceof HTMLUListElement)) throw new Error("ไม่พบ <ul id=\"equipment-list\">");
if (!(summary instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"summary\">");
if (!(message instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"message\">");
if (!(addForm instanceof HTMLFormElement)) throw new Error("ไม่พบ <form id=\"add-form\">");
if (!(newName instanceof HTMLInputElement)) throw new Error("ไม่พบ <input id=\"new-name\">");

// ---------- state ----------
// ข้อมูลอยู่ที่ตัวแปรนี้ที่เดียว หน้าจอวาดจากตัวแปรนี้
let items: Equipment[] = loadItems();

// ฟังก์ชันที่ใช้ element ข้างบน เขียนเป็น arrow function (const ... = () => {})
// ถ้าเขียน function render() {...} TS จะฟ้อง 'list' is possibly 'null' ทั้งที่เช็คแล้ว
// เพราะ function ถูกยกขึ้นไปไว้บนสุดของไฟล์ ก่อนบรรทัดที่เช็ค

// ---------- แสดงข้อความ ----------
// ส่งข้อความว่าง "" เพื่อซ่อน
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  const availableCount = listAvailable(current).length;
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${availableCount}`;

  list.replaceChildren();

  for (const item of current) {
    const li = document.createElement("li");

    const label = document.createElement("span");
    if (item.status === "available") {
      label.textContent = `${item.name} · ว่าง`;
    } else {
      const borrower = item.borrowedBy === undefined ? "ไม่มีผู้ยืม" : item.borrowedBy;
      label.textContent = `${item.name} · ${borrower}ยืม`;
    }
    li.appendChild(label);

    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.dataset.id = String(item.id);
    if (item.status === "available") {
      toggleButton.dataset.action = "borrow";
      toggleButton.textContent = "ยืม";
    } else {
      toggleButton.dataset.action = "return";
      toggleButton.textContent = "คืน";
    }
    li.appendChild(toggleButton);

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.dataset.id = String(item.id);
    removeButton.dataset.action = "remove";
    removeButton.textContent = "ลบ";
    li.appendChild(removeButton);

    list.appendChild(li);
  }
};

// ---------- CP6 event ----------
// ฟอร์มเพิ่มอุปกรณ์
addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    items = addItem(items, newName.value);
    saveItems(items);
    render(items);
    newName.value = "";
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

// ปุ่มในรายการ: ผูก click ที่ list ครั้งเดียว (event delegation)
list.addEventListener("click", (event) => {
  const button = event.target;
  if (!(button instanceof HTMLButtonElement)) return;

  const id = Number(button.dataset.id);
  try {
    if (button.dataset.action === "borrow") {
      items = borrowItem(items, id, USER_ID);
    } else if (button.dataset.action === "return") {
      items = returnItem(items, id);
    } else if (button.dataset.action === "remove") {
      items = removeItem(items, id);
    } else {
      return;
    }
    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
