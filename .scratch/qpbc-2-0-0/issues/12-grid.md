# 12: Set both required grid dimensions

**What to build:** Adjust columns and rows together with independent steppers and judge the grid against the screenshot.

**Blocked by:** [09 Guide screenshot import and the outer crop](09-setup.md)

**Status:** ready-for-agent

- [ ] Implement Q6–Q7 on the confirmed crop. Each count is required and limited independently to integer 1–8. At 4 × 8 only Rows + is disabled. Test 1 × 1, 1 × 8, 8 × 1 and 8 × 8.
- [ ] Render 21 interior dots at 4 × 8. Keep outer snap edges coincident with the crop. How to set the grid uses the same geometry and returns to unchanged counts.
- [ ] Use the frozen 48 dp stepper targets and display values and disabled states at both limits. Returning from alignment restores the draft. Saving one target never changes another target's counts.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
