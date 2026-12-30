/* eslint-env node */
import assert from "node:assert/strict";
import test from "node:test";
import { calculateTiffinCost, calculateTotalCost, countUniqueDates, calculateEmployeeOrders } from "../src/utils/tiffinConfig.js";

const employee = {_id:"demo-1", name:"Demo employee"};
const date = "2026-12-01T00:00:00.000Z";
const orders = [
  {employeeId:employee, tiffinType:"full", date},
  {employeeId:employee, tiffinType:"half", date},
  {employeeId:employee, tiffinType:"only-sabji", vegetableId:{name:"Paneer",price:45}, date:"2026-12-02T00:00:00.000Z"},
];

test("meal pricing uses configured full and half rates and the selected sabji price", () => {
  assert.deepEqual(orders.map(calculateTiffinCost), [100,70,45]);
  assert.equal(calculateTotalCost(orders), "₹215.00");
  assert.equal(calculateTotalCost([]), "₹0.00");
  assert.equal(countUniqueDates(orders), 2);
});

test("monthly report groups orders and costs by employee", () => {
  const result = calculateEmployeeOrders([...orders, {...orders[0], employeeId:{_id:"demo-2",name:"Another employee"}}]);
  assert.equal(result.length, 2);
  assert.equal(result[0].totalOrders, 3);
  assert.equal(result[0].totalCost, 215);
  assert.equal(result[0].orderList.length, 3);
  assert.equal(result[1].totalCost, 100);
});
