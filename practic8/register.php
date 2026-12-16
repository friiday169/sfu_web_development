<?php
// ============================================================
//  Задание 3: форма регистрации + PHP-обработка
// ============================================================

$errors = [];
$success = false;
$data = [
    'fio' => '',
    'login' => '',
    'birthdate' => ''
];

// Обработка только при POST
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data['fio']       = trim($_POST['fio'] ?? '');
    $data['login']     = trim($_POST['login'] ?? '');
    $data['birthdate'] = trim($_POST['birthdate'] ?? '');
    $password          = $_POST['password'] ?? '';
    $password2         = $_POST['password2'] ?? '';

    // Валидация ФИО
    if ($data['fio'] === '') {
        $errors[] = 'Введите ФИО.';
    } elseif (!preg_match('/^[А-Яа-яЁёA-Za-z\s\-]{2,100}$/u', $data['fio'])) {
        $errors[] = 'ФИО должно содержать только буквы, пробелы и дефис (2–100 символов).';
    }

    // Валидация логина
    if ($data['login'] === '') {
        $errors[] = 'Введите логин.';
    } elseif (!preg_match('/^[A-Za-z0-9_]{3,20}$/', $data['login'])) {
        $errors[] = 'Логин: 3–20 символов, латиница, цифры, подчёркивание.';
    }

    // Валидация пароля
    if ($password === '') {
        $errors[] = 'Введите пароль.';
    } elseif (strlen($password) < 6) {
        $errors[] = 'Пароль должен быть не короче 6 символов.';
    } elseif ($password !== $password2) {
        $errors[] = 'Пароли не совпадают.';
    }

    // Валидация даты рождения
    if ($data['birthdate'] === '') {
        $errors[] = 'Укажите дату рождения.';
    } else {
        $d = DateTime::createFromFormat('Y-m-d', $data['birthdate']);
        if (!$d || $d->format('Y-m-d') !== $data['birthdate']) {
            $errors[] = 'Некорректная дата рождения.';
        } elseif ($d > new DateTime()) {
            $errors[] = 'Дата рождения не может быть в будущем.';
        } elseif ((new DateTime())->diff($d)->y < 14) {
            $errors[] = 'Пользователь должен быть старше 14 лет.';
        }
    }

    if (empty($errors)) {
        $success = true;
        // Пароль в открытом виде не храним:
        $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    }
}
?>
<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<title>Регистрация пользователя (PHP)</title>
<style>
  body {
    font-family: Consolas, "Courier New", monospace;
    background: #1e1e1e; color: #d4d4d4;
    padding: 24px; max-width: 700px; margin: 0 auto;
  }
  h2 { color: #4fc3f7; }
  a.back {
    display: inline-block; margin-bottom: 16px; padding: 8px 14px;
    background: #2d2d2d; border: 1px solid #3c3c3c; border-radius: 4px;
    color: #d4d4d4; text-decoration: none;
  }
  a.back:hover { background: #3a3a3a; }

  form {
    background: #252526; border: 1px solid #3c3c3c;
    border-radius: 6px; padding: 20px; margin-top: 12px;
  }
  .field { margin-bottom: 14px; }
  label { display: block; margin-bottom: 4px; font-size: 13px; color: #aaa; }
  input[type="text"], input[type="password"], input[type="date"] {
    width: 100%; padding: 8px 10px; font-family: inherit; font-size: 14px;
    background: #1e1e1e; color: #d4d4d4;
    border: 1px solid #3c3c3c; border-radius: 4px;
  }
  input:focus { outline: none; border-color: #4fc3f7; }
  button {
    padding: 10px 18px; font-family: inherit; font-size: 14px;
    cursor: pointer; border: 1px solid #0e639c; background: #0e639c;
    color: #fff; border-radius: 4px;
  }
  button:hover { background: #1177bb; }

  .msg { padding: 12px 14px; border-radius: 4px; margin-bottom: 14px; }
  .msg.error { background: #3a1d1d; border-left: 4px solid #f14c4c; color: #f48771; }
  .msg.success { background: #1d3a2a; border-left: 4px solid #4ec9b0; color: #b5e8d5; }
  .msg ul { margin: 6px 0 0 18px; padding: 0; }

  .result-table { border-collapse: collapse; margin-top: 12px; width: 100%; }
  .result-table td {
    border: 1px solid #3c3c3c; padding: 8px 10px; font-size: 14px;
  }
  .result-table td:first-child { color: #888; width: 40%; }
</style>
</head>
<body>

<a class="back" href="index.php">← Назад в меню</a>

<h2>Регистрация пользователя</h2>

<?php if ($success): ?>
  <div class="msg success">
    <strong>Регистрация успешна!</strong> Данные пользователя:
  </div>
  <table class="result-table">
    <tr><td>ФИО</td><td><?= htmlspecialchars($data['fio']) ?></td></tr>
    <tr><td>Логин</td><td><?= htmlspecialchars($data['login']) ?></td></tr>
    <tr><td>Дата рождения</td><td><?= htmlspecialchars($data['birthdate']) ?></td></tr>
    <tr><td>Пароль</td><td>хэш: <code><?= htmlspecialchars(substr($passwordHash, 0, 20)) ?>…</code> (не хранится в открытом виде)</td></tr>
  </table>
<?php else: ?>

  <?php if (!empty($errors)): ?>
    <div class="msg error">
      <strong>Ошибки при регистрации:</strong>
      <ul>
        <?php foreach ($errors as $e): ?>
          <li><?= htmlspecialchars($e) ?></li>
        <?php endforeach; ?>
      </ul>
    </div>
  <?php endif; ?>

  <form method="post" action="register.php" novalidate>
    <div class="field">
      <label for="fio">ФИО</label>
      <input type="text" id="fio" name="fio"
             value="<?= htmlspecialchars($data['fio']) ?>"
             placeholder="Иванов Иван Иванович" required>
    </div>

    <div class="field">
      <label for="login">Логин</label>
      <input type="text" id="login" name="login"
             value="<?= htmlspecialchars($data['login']) ?>"
             placeholder="ivan_ivanov" required>
    </div>

    <div class="field">
      <label for="password">Пароль (минимум 6 символов)</label>
      <input type="password" id="password" name="password" required>
    </div>

    <div class="field">
      <label for="password2">Повторите пароль</label>
      <input type="password" id="password2" name="password2" required>
    </div>

    <div class="field">
      <label for="birthdate">Дата рождения</label>
      <input type="date" id="birthdate" name="birthdate"
             value="<?= htmlspecialchars($data['birthdate']) ?>" required>
    </div>

    <button type="submit">Зарегистрироваться</button>
  </form>

<?php endif; ?>

</body>
</html>