# Disclosure motion

Dialog entry animates the visual panel and overlay once. Closing removes the Radix content and restores trigger focus immediately. This avoids leaving a focus trap or pointer-blocking layer active while an exit animation runs. Reopen starts a new entry and discards the old visual state.

Select and native Accordion retain their existing placement and input behavior. The shared nested Select Escape issue is tracked independently. Verify repeated open and close, short viewports, portal scope, click-outside behavior and reduced motion before extending close animation to interactive content.
