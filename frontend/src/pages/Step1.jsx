import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useResume } from '../context/ResumeContext';
import { step1Schema } from '../utils/validation';
import Input from '../components/Input';
import Button from '../components/Button';
import { ArrowRight } from 'lucide-react';

const Step1 = () => {
  const { formData, updateFormData } = useResume();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      location: formData.location,
    },
  });

  const onSubmit = (data) => {
    updateFormData(data);
    navigate('/wizard/2');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 gap-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="sm:col-span-2">
          <Input
            id="name"
            label="Full Name *"
            placeholder="e.g. Isha Ghiya"
            error={errors.name?.message}
            {...register('name')}
          />
        </div>
        <Input
          id="email"
          label="Email Address *"
          type="email"
          placeholder="isha@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          id="phone"
          label="Phone Number *"
          type="tel"
          placeholder="+91 98765 43210"
          error={errors.phone?.message}
          {...register('phone')}
        />
        <div className="sm:col-span-2">
          <Input
            id="location"
            label="Location *"
            placeholder="e.g. Mumbai, India"
            error={errors.location?.message}
            {...register('location')}
          />
        </div>
      </motion.div>

      <div className="flex justify-end mt-8">
        <Button type="submit" variant="primary" size="md">
          Continue <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </form>
  );
};

export default Step1;
