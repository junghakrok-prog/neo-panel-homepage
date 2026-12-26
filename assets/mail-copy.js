/* 메일 주소가 보이는 자리마다 「복사」 버튼을 붙인다. 주소를 누르면 메일 앱(mailto), 복사를 누르면 주소 복사 + 「복사됐습니다」 */
(function () {
  var ADDR = 'neo-panel@naver.com';
  var live = document.createElement('div');
  live.className = 'mail-copy-toast'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  document.body.appendChild(live);
  var timer;
  function say(t) { live.textContent = t; live.classList.add('on'); clearTimeout(timer); timer = setTimeout(function () { live.classList.remove('on'); }, 2200); }
  function copy(btn) {
    var label = btn.dataset.label || (btn.dataset.label = btn.textContent);
    function done() { btn.textContent = '복사됨'; say('메일 주소가 복사됐습니다'); setTimeout(function () { btn.textContent = label; }, 2200); }
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(ADDR).then(done, fallback); } else fallback();
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = ADDR; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { say('복사가 안 되면 주소를 길게 눌러 주세요 · ' + ADDR); } ta.remove();
    }
  }
  document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
    if (a.textContent.indexOf(ADDR) < 0) return;           /* 「메일」 짧은 버튼은 그대로 */
    if (a.nextElementSibling && a.nextElementSibling.classList.contains('mail-copy')) return;
    if (a.closest('.quote-address')) return;               /* 문의 쪽은 바로 아래 「이메일 주소 복사」 단추 하나만 */
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'mail-copy'; b.textContent = a.classList.contains('btn') ? '메일 주소 복사' : '복사';
    b.setAttribute('aria-label', '메일 주소 복사 ' + ADDR);
    b.addEventListener('click', function () { copy(b); });
    if (a.classList.contains('cl')) {                      /* 칸 전체가 메일 단추면 그 칸 안에 넣는다 */
      var box = document.createElement('div'); box.className = 'cl-copy';
      a.parentNode.insertBefore(box, a); box.appendChild(a);
    }
    a.insertAdjacentElement('afterend', b);
  });
})();
