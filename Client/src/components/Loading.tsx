import Spinner from "./Spinner";

const Loading = () => (
  <div className="flex min-h-[60vh] items-center justify-center">
    <Spinner className="size-12 border-[6px]" />
  </div>
);

export default Loading;
