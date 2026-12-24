export function registerUser(users, data) {
  const email = data.email.trim().toLowerCase();

  if (users.some((u) => u.email === email)) {
    return { error: "An account with this email already exists" };
  }

  const user = {
    id: Date.now(),
    name: data.name.trim(),
    email: email,
    password: data.password,
    role: "resident"
  };

  return { user };
}

export function loginUser(users, email, password) {
  const found = users.find(
    (u) => u.email === email.trim().toLowerCase() && u.password === password
  );

  if (!found) {
    return { error: "Wrong email or password" };
  }

  return { user: found };
}