const FormField = ({ name, type = "text", value, onChange }) => (
  <div>
    <label>
      {name}
      <input type={type} name={name} value={value} onChange={onChange} />
    </label>
  </div>
);

export default FormField;
