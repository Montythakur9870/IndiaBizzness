import React from "react";
import {
  HelpCircle,
  UserPlus,
  ShoppingCart,
  Store,
  Phone,
  Mail,
  ShieldCheck,
  CheckCircle2,
  Info,
} from "lucide-react";

const UserGuidance = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto bg-white shadow-xl rounded-2xl overflow-hidden">
        {/* Header Section */}
        <div className="bg-[#2F3293] p-8 md:p-12 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4 flex items-center justify-center gap-3">
            <HelpCircle className="w-10 h-10" /> Website User Guidance
          </h1>
          <p className="text-blue-100 max-w-3xl mx-auto text-lg">
            IndiaBizzness, India's leading online B2B marketplace aim to provide
            a seamless experience to all it’s buyers & sellers through our 24*7
            helpdesk/customer care services.
          </p>
        </div>

        <div className="p-6 md:p-10 space-y-12">
          {/* General Information & Support */}
          <div className="bg-blue-50 border-l-4 border-[#2F3293] p-6 rounded-r-lg shadow-sm space-y-4">
            <div className="flex items-start gap-3">
              <Info className="w-6 h-6 text-[#2F3293] mt-1 shrink-0" />
              <div>
                <p className="text-gray-700 mb-2">
                  If you are looking for any kind of information regarding our
                  listed products & services or wish to reach us, please email
                  on <span className="font-semibold">indiabizzness@gmail.com</span> or{" "}
                  <span className="font-semibold">info@indiabizzness.com</span> or Call our Support
                  Team for any kind of issues, we are waiting to help you grow
                  your business and services with our B2B portal.
                </p>
                <p className="text-gray-700">
                  IndiaBizzness team is always available to help you. Kindly
                  call us at <span className="font-semibold">+919818327437</span> if you face any kind of issues
                  while registering or submitting requirements or listings at{" "}
                  <span className="font-semibold">www.indiabizzness.com</span>
                </p>
              </div>
            </div>
          </div>

          {/* For New Users Section */}
          <section>
            <div className="flex items-center gap-3 mb-6 border-b pb-2 border-gray-200">
              <div className="p-2 bg-green-100 rounded-lg text-green-700">
                <UserPlus className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">For New Users</h2>
            </div>
            
            <div className="space-y-4 text-gray-700">
              <div className="flex gap-3">
                 <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-1" />
                 <p>Please click on the “Sign in” tab on right hand top on home page. A Registration form will open. Kindly fill up the information and select a password of minimum 8 characters. Click on Submit..Verify your Mobile no. and Email id. Once done, you will see the message Welcome to Indiabizzness.</p>
              </div>
              <div className="flex gap-3">
                 <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-1" />
                 <p>After registration, please close the pop-up and click on Sign in tab, enter your Email ID and Password ,Home page will open with your name, confirming that you have successfully logged in.</p>
              </div>
              <div className="flex gap-3">
                 <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-1" />
                 <p>Now click on My Account tab on right hand top. Your account page will open. Please fill-up all the Personal information, your business profile, your company information and also upload your picture or logo of your company so that buyer can easily recognize you.</p>
              </div>
               <div className="flex gap-3">
                 <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-1" />
                 <p>If you wish to sell your products through our website, please click on seller Dashboard a new page will open. Select the product category and fill up all the required information, upload the image of the product upto 200kb size max. Please enter the price of your product at which you want to sell the product. After filling all the information please press submit tab and your information will be submitted.</p>
              </div>
              <div className="flex gap-3">
                 <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-1" />
                 <p>Our admin team will review the information and image submitted for final approved. After approval it will be posted on the website.</p>
              </div>
               <div className="flex gap-3">
                 <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-1" />
                 <p>Change of password: you can always change your password anytime. We advise to change the password frequently to avoid any misuse by some body.</p>
              </div>
              <div className="flex gap-3">
                 <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-1" />
                 <p>Forget Password: In case you forget password, please click Sign in, on home page, enter your Email ID and then submit. You will receive an email with a link to change your password, Click on the link and set your password, again login on the home page with a new password.</p>
              </div>
               <div className="flex gap-3">
                 <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-1" />
                 <p>If you are a buyer, you can either search the products of your interest on our website and directly contact the seller. Alternatively, you can post your requirements on home page we will find a suitable supplier for your requirements.</p>
              </div>
               <div className="flex gap-3">
                 <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-1" />
                 <p>If you are a service provider then you can post your services with complete details and images. Interested person will directly contact you.</p>
              </div>
            </div>
          </section>

          {/* For Buyers Section */}
          <section>
            <div className="flex items-center gap-3 mb-6 border-b pb-2 border-gray-200">
               <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
                <ShoppingCart className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">For Buyers</h2>
            </div>
            
            <div className="space-y-4 text-gray-700 bg-orange-50 p-6 rounded-xl border border-orange-100">
              <p>Find products and suppliers: Browse products of your interest according to category. Our website is having various products as per category. Please click on “ View all categories Tab” on Home page, select the category and browse the product.</p>
              <p>Contact seller: Each product is having a “Enquire Now” tab so that you can directly contact the supplier. The supplier phone number is also the mentioned on the posting itself. You can contact the seller directly on the phone also or obtain official detailed quotation on your email id after submitting your enquiry.</p>
              <p>Alternatively you can post your requirements on your “Post requirement Form” given at the Footer of home page. Please tell us your requirements in detail and submit. We will circulate your requirements among the respective suppliers and try to help you to fulfill your requirements.</p>
              <p>You can also register by joining ,which is free of cost and post your requirement.</p>
            </div>
          </section>

          {/* For Sellers Section */}
          <section>
            <div className="flex items-center gap-3 mb-6 border-b pb-2 border-gray-200">
              <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
                <Store className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">For Sellers</h2>
            </div>

            <div className="space-y-4 text-gray-700 bg-purple-50 p-6 rounded-xl border border-purple-100">
               <p>Selling of your any product it may be a machine, industrial product, consumer product, electronics goods, construction products or agriculture produce is absolutely free. You can post as many products as you wish along with images. If you are a service provider, you can also post your offer for your services.</p>
               <p>which is free . On the home page right top click on Sign up Free Tab. A registration form will open. Kindly fill up the information and select the password of minimum 8 characters. Click on register and you will see the massage ‘Welcome to Indiabizzness’.</p>
               <p>Please close the popup window and click on Signin tab. Enter your Email id and Password. Home page will open again with your name, confirming that you have successfully logged in.</p>
               <p>Now click on my account tab on Right Hand top. Your account page will open .Please fill up the personal information, your business profile, your company information and also upload your logo/picture of your company so that buyer can easily recognize you.</p>
               <p>Please click on seller dashboard. A new page will open. Select the product category and fill up all the required information, upload the image of the product upto 200kb size max. Please also enter the price of your product at which you want to sell. After fill up all the information Please press submit tab and your information will be submitted.</p>
               <p>Our admin team will review your submission and image submitted for final approval. After approval it will be visible on the website.</p>
               <p>You will get all the enquiries received for your products directly on your email id .The buyer can also contact you directly through telephone/mobile no. mentioned on your posting.</p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};

export default UserGuidance;