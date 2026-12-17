#pragma once
// In rich editors a Backspace may erase several UTF-16 units. Where possible,
// select precisely the draft we produced, never guess how many graphemes the
// host would remove. All text-pattern work runs on the existing UIA thread.
namespace replace_range {
enum class Result { unavailable, rejected, selected };
struct Request {
  Target target;
  std::wstring expected;
  HANDLE ready = CreateEventW(nullptr, TRUE, FALSE, nullptr);
  std::atomic<bool> abandoned{false};
  std::atomic<Result> result{Result::rejected};
  ~Request() { CloseHandle(ready); }
};
static HANDLE wake;
static std::mutex locker;
static std::shared_ptr<Request> waiting;
template <class T> struct AutoRelease {
  T *p = nullptr;
  ~AutoRelease() {
    if (p)
      p->Release();
  }
  T *operator->() const { return p; }
};
Result select(IUIAutomation *uia, Request &job) {
  Target now;
  auto valid = [&] {
    return !job.abandoned && job.target.version == generation &&
           foreground(now) && job.target.root == now.root &&
           job.target.focus == now.focus;
  };
  if (!valid())
    return Result::rejected;
  AutoRelease<IUIAutomationElement> field;
  RECT box{};
  if (FAILED(uia->GetFocusedElement(&field.p)) || !editable(field.p, box, true))
    return Result::rejected;
  AutoRelease<IUIAutomationTextPattern> text;
  if (FAILED(field->GetCurrentPatternAs(UIA_TextPatternId,
                                        IID_PPV_ARGS(&text.p))) ||
      !text.p)
    return Result::unavailable;
  AutoRelease<IUIAutomationTextRangeArray> selections;
  AutoRelease<IUIAutomationTextRange> range;
  int count = 0;
  if (FAILED(text->GetSelection(&selections.p)) || !selections.p ||
      FAILED(selections->get_Length(&count)) || count != 1 ||
      FAILED(selections->GetElement(0, &range.p)) || !range.p)
    return Result::unavailable;
  int delta = 0;
  if (FAILED(range->CompareEndpoints(TextPatternRangeEndpoint_Start, range.p,
                                     TextPatternRangeEndpoint_End, &delta)) ||
      delta != 0)
    return Result::rejected;
  // Request at most the active word plus one unit to detect overshoot.
  for (size_t i = 0; i < job.expected.size() && !job.abandoned; i++) {
    int moved = 0;
    if (FAILED(range->MoveEndpointByUnit(TextPatternRangeEndpoint_Start,
                                         TextUnit_Character, -1, &moved)) ||
        !moved)
      return Result::rejected;
    BSTR b = nullptr;
    if (FAILED(range->GetText(int(job.expected.size() + 1), &b)) || !b)
      return Result::rejected;
    const auto length = SysStringLen(b);
    const bool matches = length == job.expected.size() &&
                         job.expected.compare(0, length, b, length) == 0;
    SysFreeString(b);
    if (matches) {
      if (!valid() || FAILED(range->Select()))
        return Result::rejected;
      return Result::selected;
    }
    if (length >= job.expected.size())
      break;
  }
  return Result::rejected;
}
void process(IUIAutomation *uia) {
  std::shared_ptr<Request> job;
  {
    std::lock_guard<std::mutex> guard(locker);
    job.swap(waiting);
  }
  if (job) {
    job->result = select(uia, *job);
    SetEvent(job->ready);
  }
}
Result request(const Target &t, const std::wstring &word) {
  auto job = std::make_shared<Request>();
  job->target = t;
  job->expected = word;
  {
    std::lock_guard<std::mutex> guard(locker);
    waiting = job;
  }
  SetEvent(wake);
  if (WaitForSingleObject(job->ready, 65) == WAIT_OBJECT_0)
    return job->result.load();
  job->abandoned = true;
  return Result::rejected;
}
} // namespace replace_range
