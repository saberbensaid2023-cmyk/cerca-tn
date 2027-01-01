import test from "node:test";
import assert from "node:assert/strict";
import { draftErrorMessages, draftStatusMessages } from "../lib/marketplace/draft-messages.mjs";

const requiredErrorFields = [
  "category", "title", "description", "governorate", "city",
  "price", "contractType", "salaryMin", "salaryMax"
];

test("every listing validation error has Arabic and French copy", () => {
  for (const language of ["ar", "fr"]) {
    assert.deepEqual(Object.keys(draftErrorMessages[language]).sort(), [...requiredErrorFields].sort());
    for (const field of requiredErrorFields) {
      assert.equal(typeof draftErrorMessages[language][field], "string");
      assert.ok(draftErrorMessages[language][field].trim().length > 0);
    }
  }
});

test("every draft status has Arabic and French copy", () => {
  const keys = [
    "restored", "readUnavailable", "saved", "saveUnavailable",
    "removed", "removeUnavailable", "validNotPublished", "signInRequired", "serverUnavailable"
  ];
  for (const language of ["ar", "fr"]) {
    assert.deepEqual(Object.keys(draftStatusMessages[language]).sort(), [...keys].sort());
    for (const key of keys) {
      assert.ok(draftStatusMessages[language][key].trim().length > 0);
    }
  }
});
