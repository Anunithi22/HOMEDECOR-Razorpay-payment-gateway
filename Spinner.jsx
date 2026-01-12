import spinner from "../assets/spinner.svg";

const Spinner = () => {
  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <img src={spinner} alt="Loading..." className="h-16 w-16 animate-spin" />
    </div>
  );
};

export default Spinner;
