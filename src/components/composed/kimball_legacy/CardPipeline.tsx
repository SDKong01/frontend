import { CalendarDaysIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { ListPipelines } from "@/types/dataPipeline";

export interface CardComponentProps extends ListPipelines {
  onClickRun: (id: string) => void;
  onClickHistory: (id: string) => void;
  onClickEdit: (id: string) => void;
}

const PipelineCardComponent = ({
  id,
  name,
  status,
  updated_at,
  dag_id,
  is_complete,
  is_active,
  schedule_interval,
  onClickRun = (id: string) => { },
  onClickHistory = (id: string) => { },
  onClickEdit = (id: string) => { },
}: CardComponentProps) => {
  return (
    <div className="bg-white rounded-3xl">
      <div className="grid grid-cols-6 gap-7 bg-white px-8 py-6 font-nunito w-full items-center">
        <div className="col-span-2">
          <div className="flex">
            <div>
              <h6 className="text-slate-600 text-xl font-semibold">{name}</h6>
              <div className="flex items-center gap-2">
                <p className="font-light">Last update:</p>
                <span className="text-slate-600">{updated_at}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center align-middle">
          <div className="flex items-center justify-between">
            {status === "deployed" && (
              <div className="bg-green-100 text-green-800 text-xs font-medium mr-2 px-3 py-1 rounded-full dark:bg-green-900 dark:text-green-300">
                Deployed
              </div>
            )}
            {status === "draft" && (
              <div className="bg-yellow-100 text-yellow-800 text-xs font-medium mr-2 px-3 py-1 rounded-full dark:bg-yellow-900 dark:text-yellow-300">
                Draft
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            {typeof schedule_interval === "string" && schedule_interval.trim() !== "" ? (
              <div className="flex items-center justify-between">
                <div>
                  <CalendarDaysIcon
                    className="h-4 w-4 text-blue-500 inline-block mr-1"
                  />
                </div>
                <div className="text-slate-600">{schedule_interval}</div>
              </div>
            ) : (
              <div>
                <CalendarDaysIcon
                  className="h-4 w-4 text-gray-500 inline-block mr-1"
                />
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end col-span-2">
          <div className="flex flex-row gap-3 items-center text-white justify-center lg:flex lg:w-auto lg:gap-3 lg:justify-center md:flex-row md:w-full">

            {status === "deployed" ? (
              <>
                <button
                  className="cursor-pointer w-20 h-10 rounded-md items-center justify-center  bg-blue-500 group-hover:bg-blue-700"
                  onClick={() => onClickRun(dag_id)}
                >
                  Run
                </button>
                <button className="cursor-pointer w-20 h-10 rounded-md items-center justify-center  bg-blue-700 group-hover:bg-blue-800"
                  onClick={() => onClickEdit(id)}
                >
                  History
                </button>
                <Switch checked={is_active} onCheckedChange={() => { }} />
              </>
            ) : (
              <>
                <button
                  className="cursor-pointer w-40 h-10 rounded-md items-center justify-center  bg-blue-500 group-hover:bg-blue-700"
                  onClick={() => onClickEdit(id)}
                >
                  Continue editing
                </button>
              </>
            )}



          </div>
        </div>
      </div>
    </div>
  );
};

export default PipelineCardComponent;
