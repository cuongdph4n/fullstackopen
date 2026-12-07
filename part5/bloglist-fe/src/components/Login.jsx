import FormField from "./FormField";

const Login = ({ loginData, onLogin, onChange }) => (
  <div>
    <h2>Log in to application</h2>
    <form onSubmit={onLogin}>
      {["username", "password"].map((field) => (
        <FormField
          key={field}
          name={field}
          type={field === "password" ? "password" : "text"}
          value={loginData[field]}
          onChange={onChange}
        />
      ))}
      <button type="submit">login</button>
    </form>
  </div>
);

export default Login;
