export default function GreenBackground({ children }: { children: React.ReactNode }) {
  return (
    <div className="">
      <div className="flex flex-col w-full">
        <main className='relative'>
          <div className="bg-blue-100 -z-10" >
              <div className="h-[424px] absolute transition-colors w-[424px] top-0 right-0 bg-green-300 rounded-full blur-[300px] "></div>
              <div className="h-[424px] w-[424px] absolute bottom-0 left-0 rounded-full  blur-[300px] bg-green-300"></div>
            </div>
          <div>{children}</div>
        </main>
      </div>
    </div>
  );
}