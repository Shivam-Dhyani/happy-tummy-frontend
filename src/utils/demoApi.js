// Fictional, session-scoped demo. No requests or mutations ever reach the live database.
const uid = () => globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2);
const day = (value = new Date()) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date.toISOString();
};
const offset = (value, amount) => {
  const date = new Date(value);
  date.setDate(date.getDate() + amount);
  return date;
};
const menu = () => [{ _id: uid(), name: "Paneer masala", price: 45 }, { _id: uid(), name: "Aloo gobi", price: 35 }, { _id: uid(), name: "Chana masala", price: 40 }];
const seed = () => {
  const employees = ["Demo employee A", "Demo employee B", "Demo employee C", "Demo employee D"].map(name => ({ _id: uid(), name, hasAccess: false }));
  const dates = [day(offset(new Date(), 1)), day(new Date())];
  const lastMonth = new Date();
  lastMonth.setDate(1);
  lastMonth.setMonth(lastMonth.getMonth() - 1);
  dates.push(...[2, 4, 6, 8, 10, 12].map(n => day(offset(lastMonth, n))));
  const menus = dates.map(date => ({ _id: uid(), date, vegetables: menu() }));
  const orders = menus.flatMap((item, index) => employees.slice(0, index % 2 ? 2 : 3).map((employee, i) => ({
    _id: uid(), employeeId: { ...employee }, tiffinType: ["full", "half", "only-sabji"][i], vegetableId: { ...item.vegetables[i] }, date: item.date,
  })));
  return { employees, menus, orders };
};
let data = seed();
export const resetDemo = () => { data = seed(); };
const fail = (message) => { throw Object.assign(new Error(message), { response: { data: { error: message } } }); };
export async function demoRequest(method, path, body) {
  const target = new URL(path, "https://demo.invalid");
  const resource = target.pathname.replace(/\/$/, "");
  const q = target.searchParams;
  let result;
  if (method === "GET" && resource === "/employees") result = data.employees;
  else if (method === "POST" && resource === "/employees") {
    const name = String(body?.name || "").trim();
    if (!name || data.employees.some(e => e.name === name)) fail("Enter a unique employee name.");
    const employee = { _id: uid(), name, hasAccess: false };
    data.employees.push(employee); result = { message: "Employee added!", employee };
  } else if (method === "GET" && resource === "/vegetables") {
    result = data.menus.filter(m => m.date === day(q.get("date")));
  } else if (method === "POST" && resource === "/vegetables/add") {
    const date = day(body.date);
    let item = data.menus.find(m => m.date === date);
    if (!item) { item = { _id: uid(), date, vegetables: [] }; data.menus.push(item); }
    item.vegetables.push(...body.vegetables.map(v => ({ ...v, _id: uid(), price: Number(v.price) })));
    result = { message: "Vegetables added successfully!" };
  } else if (method === "GET" && resource === "/tiffin") {
    const start = new Date(q.get("start")).getTime();
    const end = q.has("end") ? new Date(q.get("end")).getTime() : start + 86400000;
    result = data.orders.filter(o => { const date = new Date(o.date).getTime(); return date >= start && date < end; });
  } else if (method === "POST" && resource === "/tiffin/select") {
    const employee = data.employees.find(e => e._id === body.employeeId);
    const item = data.menus.find(m => m.date === day(body.date));
    const vegetable = item?.vegetables.find(v => v._id === body.vegetableId);
    if (!employee || !vegetable || !["full","half","only-sabji"].includes(body.tiffinType)) fail("Choose a valid employee, meal and menu.");
    data.orders.push({ _id: uid(), employeeId: { ...employee }, vegetableId: { ...vegetable }, date: item.date, tiffinType: body.tiffinType });
    result = { message: "Tiffin selection saved successfully!" };
  } else fail("This action is unavailable in the demo.");
  return { data: JSON.parse(JSON.stringify(result)) };
}
