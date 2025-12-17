import Image from "next/image";

const DatasetIcon = "/icons/database.svg";
const TrashIcon = "/icons/trash.svg";
const monzaLogo = "/images/MONZA-Logo.png";
const sennaLogo = "/images/SENNA-Logo.png";

// Define the props type for KtableCardComponent
interface KtableCardComponentProps {
  tableName: string;
  tableID: string;
  modifyDate: string;
  createdDate: string;
  onClickDelete?: (id: string) => void;
}

const KtableCardComponent = ({
  tableName,
  tableID,
  modifyDate,
  createdDate,
  onClickDelete = (id: string) => { },
}: KtableCardComponentProps) => {
  return (
    <div className="bg-white">
      <label htmlFor={tableID}>
        <div className="flex bg-white px-8 py-6 font-nunito w-full items-center rounded-t">
          <div className="cursor-pointer font-nunito flex w-full border-white">
            <div className="flex xl:w-3/10 md:w-full">
              <div className="flex items-center">
                {/* <div className="flex items-center space-x-2">
                  <RadioGroupItem id={tableID} value={tableID} checked={isSelected} className="border-slate-200 text-green-500" />
                </div> */}
              </div>
              <div className="flex max-w-80 gap-6">
                <div className="flex flex-col justify-center items-center">
                  <Image src={DatasetIcon} alt="Dataset Icon" className="group-hover:text-green-500 text-blue-400" width={24} height={24} />
                </div>
                <div>
                  <span className="text-slate-400 font-semibold text-x">
                    K-Table Name
                  </span>
                  <h6 className="text-slate-600 text-xl font-bold">
                    {tableName}
                  </h6>
                </div>
              </div>
            </div>

            <div className="flex ml-auto gap-12">
              <div className="">
                <h6 className="text-slate-400 font-semibold text-x">
                  Modify Date
                </h6>
                <span className="text-slate-600 text-xl font-semibold">
                  {modifyDate}
                </span>
              </div>
              <div className="">
                <h6 className="text-slate-400 font-semibold text-x">
                  Created Date
                </h6>
                <span className="text-slate-600 text-xl font-semibold">
                  {createdDate}
                </span>
              </div>
            </div>
          </div>
          <div className="bg-white ml-6">
            <div className="flex flex-row gap-3 text-white justify-center lg:flex lg:w-auto lg:gap-3 lg:justify-center md:flex-row md:w-full">
              <button
                className="cursor-pointer rounded-md items-center justify-center group-hover:bg-green-700"
                onClick={() => window.open("https://senna-uat.kainam.app/", "_blank")}
              >
                <Image src={sennaLogo} alt="Senna Logo" className="mr-2 inline" width={128} height={128} />
              </button>
              <button className="cursor-pointer rounded-md items-center justify-center  group-hover:bg-green-700 ml-5"
                onClick={() => window.open("https://kainam.netlify.app/", "_blank")}
              >
                <Image src={monzaLogo} alt="Monza Logo" className="mr-2 inline" width={128} height={128} />
              </button>
              <button
                onClick={() => { onClickDelete(tableID); }}
                className="bg-rose-600 text-white rounded-md p-2 hover:bg-rose-700 transition-colors"
              >
                Delete
              </button>

              <Image src={TrashIcon} alt="Trash Icon" className="cursor-pointer group-hover:text-green-500" width={24} height={24} />
            </div>
          </div>
        </div>
      </label>
    </div>
  );
};

export default KtableCardComponent;
