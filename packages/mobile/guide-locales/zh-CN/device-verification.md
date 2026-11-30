# 真机验证

记录候选版本提交、操作系统、浏览器、屏幕阅读器版本，并区分真机和模拟器。在关闭和打开屏幕阅读器的情况下分别执行任务，记录实际播报或屏幕上观察到的结果。

## 验证任务

- 对于底部面板和自适应对话框，检查软件键盘和屏幕旋转前后的输入与焦点，以及关闭后能否回到触发按钮。
- 使用按钮展开滑动操作并执行操作，确认列表行被移除后，焦点移到下一行或结果提示。
- 验证刷新中的提示、失败、重试和完成反馈。加入第二根手指时，下拉手势应取消且不发送请求。
- 验证打开操作面板时首先聚焦取消按钮，不可用选项无法激活。对于底部导航，检查当前页面的播报以及返回操作。

## 当前证据

Android WebView 测试使用 Pixel 8 模拟器、Android 16 API 36 和 TalkBack。Android Chrome、Android 和 iOS 真机、iOS VoiceOver，以及剩余对比项目仍需补充证据。请查看[完整步骤和结果（英文）](https://github.com/Oddmash/oddmash-ui/blob/develop/packages/mobile/docs/device-verification.md)及[浏览器验证记录（英文）](alpha-verification.md)。
