import assert from "node:assert/strict";
import test from "node:test";
import { demoRequest, resetDemo } from "../src/utils/demoApi.js";
test("sample orders are added and reset without live network access", async () => {
  resetDemo();
  const {data:employees} = await demoRequest("GET","/employees");
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate()+1); tomorrow.setHours(0,0,0,0);
  const date = tomorrow.toISOString();
  const {data:menus} = await demoRequest("GET","/vegetables?date="+encodeURIComponent(date));
  assert(menus.length);
  const query = "/tiffin?start="+encodeURIComponent(date);
  const count = (await demoRequest("GET",query)).data.length;
  await demoRequest("POST","/tiffin/select",{employeeId:employees[0]._id,tiffinType:"full",vegetableId:menus[0].vegetables[0]._id,date});
  assert.equal((await demoRequest("GET",query)).data.length,count+1);
  resetDemo();
  assert.equal((await demoRequest("GET",query)).data.length,count);
});
