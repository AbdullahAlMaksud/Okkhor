#pragma once
// Only the draft emitted by this input session may be replaced. A fresh
// selection or click must never turn a subsequent key into a deletion.
std::wstring draft;
struct Delta {
  size_t erase;
  std::wstring add;
};
Delta diff(const std::wstring &from, const std::wstring &to) {
  size_t keep = 0;
  while (keep < from.size() && keep < to.size() && from[keep] == to[keep])
    ++keep;
  if (keep < from.size() && keep && IS_HIGH_SURROGATE(from[keep - 1]))
    --keep;
  return {from.size() - keep, to.substr(keep)};
}
std::vector<INPUT> outputEvents(const std::wstring &word, WORD next,
                                size_t erase = 0) {
  std::vector<INPUT> events;
  auto pair = [&](WORD vk, WORD scan, DWORD flags) {
    INPUT e{};
    e.type = INPUT_KEYBOARD;
    e.ki.wVk = vk;
    e.ki.wScan = scan;
    e.ki.dwExtraInfo = mark;
    e.ki.dwFlags = flags;
    events.push_back(e);
    e.ki.dwFlags |= KEYEVENTF_KEYUP;
    events.push_back(e);
  };
  for (size_t n = 0; n < erase; n++)
    pair(VK_BACK, 0, 0);
  for (wchar_t c : word)
    pair(0, c, KEYEVENTF_UNICODE);
  if (next)
    pair(next, 0, 0);
  return events;
}

// An EDIT control has exact UTF-16 offsets. Replace only the changed suffix
// by selection, even if the host would delete a whole conjunct on Backspace.
LONG editEnd = -1;
bool replaceEdit(HWND edit, const Delta &change) {
  DWORD a = 0, b = 0;
  DWORD_PTR unused = 0;
  auto message = [&](UINT msg, WPARAM w, LPARAM l) {
    return SendMessageTimeoutW(edit, msg, w, l, SMTO_ABORTIFHUNG | SMTO_BLOCK,
                               50, &unused) != 0;
  };
  if (!message(EM_GETSEL, (WPARAM)&a, (LPARAM)&b))
    return false;
  if (!draft.empty() && (a != b || a != DWORD(editEnd) || a < change.erase))
    return false;
  const DWORD start = a - DWORD(change.erase);
  if (change.erase && !message(EM_SETSEL, start, a))
    return false;
  if (!message(EM_REPLACESEL, TRUE, (LPARAM)change.add.c_str()))
    return false;
  editEnd = LONG(start + change.add.size());
  return true;
}

bool sendWord(const Target &target, WORD nav = 0) {
  auto pending = wide(ok_preedit(engine));
  const auto next = wide(ok_commit(engine)) + pending;
  auto change = diff(draft, next);
#ifdef OKKHOR_INPUT_TEST
  if (target.focus) {
    if (!replaceEdit(target.focus, change))
      return false;
  } else {
    auto events = outputEvents(change.add, nav, change.erase);
    for (auto &e : events)
      if (!(e.ki.dwFlags & KEYEVENTF_KEYUP)) {
        if (e.ki.wVk == VK_BACK) {
          if (testOutput.empty())
            return false;
          testOutput.pop_back();
        } else if (e.ki.dwFlags & KEYEVENTF_UNICODE)
          testOutput += wchar_t(e.ki.wScan);
      }
  }
#else
  Target check;
  if (!current(check) || !same(check, target))
    return false;
  if (classicEdit(target.focus) && IsWindowUnicode(target.focus)) {
    if ((change.erase || !change.add.empty()) &&
        !replaceEdit(target.focus, change))
      return false;
    change = {0, L""};
  } else if (change.erase > 1 || (change.erase == 1 && draft.size() > 1 &&
                                  (draft[draft.size() - 2] == L'্' ||
                                   wcschr(L"ািীুূৃেৈোৌ্ঁ", draft.back())))) {
    auto status = replace_range::request(target, draft);
    if (status == replace_range::Result::rejected)
      return false;
    if (status == replace_range::Result::selected) {
      change = {next.empty() ? size_t(1) : size_t(0), next};
    } else if (change.erase > 1 &&
               draft.find_first_of(L"ািীুূৃেৈোৌ্ঁ") != std::wstring::npos) {
      // No text pattern. Never guess how many backspaces erase a conjunct.
      return false;
    }
    if (!current(check) || !same(check, target))
      return false;
  }
  auto events = outputEvents(change.add, nav, change.erase);
  if (!events.empty() && SendInput(UINT(events.size()), events.data(),
                                   sizeof(INPUT)) != events.size())
    return false;
#endif
  draft = std::move(pending);
  return true;
}
