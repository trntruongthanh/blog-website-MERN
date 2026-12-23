import Button from "./button";

const ErrorMessage = ({ message = "Could not load the posts.", onRetry }) => (
  <div className="text-center w-full p-8 rounded-xl bg-grey/50 mt-4" role="alert">
    <p className="text-xl">{message}</p>
    <p className="text-dark-grey mt-1">The server may still be starting up. Try again in a moment.</p>
    <Button onClick={onRetry} className="btn-dark py-2 mt-5 hover:!bg-black/80">
      Try again
    </Button>
  </div>
);

export default ErrorMessage;
